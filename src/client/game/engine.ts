import type { PublicScene, PublicStation } from '../../shared/simulation';

export type EngineHooks = {
  onInteract: (station: PublicStation) => void;
  onObjective?: (text: string) => void;
};

export type EngineHandle = {
  destroy: () => void;
  setMessage: (text: string | null) => void;
  setObjective: (text: string) => void;
  setChamberPreview: (mode: 'directional' | 'diffuse' | null) => void;
};

type Vec = { x: number; y: number };

function rectsOverlap(
  a: { x: number; y: number; w: number; h: number },
  b: { x: number; y: number; w: number; h: number }
): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function createInvestigationEngine(
  canvas: HTMLCanvasElement,
  scene: PublicScene,
  hooks: EngineHooks
): EngineHandle {
  const maybeCtx = canvas.getContext('2d');
  if (!maybeCtx) {
    return {
      destroy: () => undefined,
      setMessage: () => undefined,
      setObjective: () => undefined,
      setChamberPreview: () => undefined,
    };
  }
  const ctx: CanvasRenderingContext2D = maybeCtx;

  const tile = scene.tileSize;
  const player: Vec & { w: number; h: number } = {
    x: scene.spawn.x * tile + 4,
    y: scene.spawn.y * tile + 4,
    w: tile - 8,
    h: tile - 8,
  };
  const keys = new Set<string>();
  let message: string | null = scene.briefing;
  let objective = scene.objective;
  let chamberMode: 'directional' | 'diffuse' | null = null;
  let raf = 0;
  let last = performance.now();
  let facing: 'south' | 'north' | 'east' | 'west' = 'south';
  let bob = 0;

  const worldW = scene.width * tile;
  const worldH = scene.height * tile;

  function resize(): void {
    const parent = canvas.parentElement;
    const cssW = parent?.clientWidth ?? 360;
    const cssH = Math.min(420, Math.max(280, Math.floor(cssW * 0.75)));
    const scale = Math.max(1, Math.floor(Math.min(cssW / worldW, cssH / worldH)));
    canvas.width = worldW;
    canvas.height = worldH;
    canvas.style.width = `${worldW * scale}px`;
    canvas.style.height = `${worldH * scale}px`;
    ctx.imageSmoothingEnabled = false;
  }

  function blocked(next: { x: number; y: number; w: number; h: number }): boolean {
    if (next.x < tile || next.y < tile || next.x + next.w > worldW - tile || next.y + next.h > worldH - tile) {
      return true;
    }
    for (const wall of scene.walls) {
      const wr = {
        x: wall.x * tile,
        y: wall.y * tile,
        w: wall.w * tile,
        h: wall.h * tile,
      };
      if (rectsOverlap(next, wr)) return true;
    }
    return false;
  }

  function nearestStation(): PublicStation | null {
    let best: PublicStation | null = null;
    let bestDist = Number.POSITIVE_INFINITY;
    const cx = player.x + player.w / 2;
    const cy = player.y + player.h / 2;
    for (const station of scene.stations) {
      const sx = (station.x + station.w / 2) * tile;
      const sy = (station.y + station.h / 2) * tile;
      const dist = Math.hypot(sx - cx, sy - cy);
      if (dist < tile * 1.6 && dist < bestDist) {
        best = station;
        bestDist = dist;
      }
    }
    return best;
  }

  function interact(): void {
    const station = nearestStation();
    if (station) hooks.onInteract(station);
  }

  function draw(): void {
    ctx.clearRect(0, 0, worldW, worldH);

    // Floor
    for (let y = 0; y < scene.height; y += 1) {
      for (let x = 0; x < scene.width; x += 1) {
        const shade = (x + y) % 2 === 0 ? '#1a2438' : '#152033';
        ctx.fillStyle = shade;
        ctx.fillRect(x * tile, y * tile, tile, tile);
      }
    }

    // Plaza glow
    ctx.fillStyle = 'rgba(251, 191, 36, 0.08)';
    ctx.fillRect(2 * tile, 6 * tile, 5 * tile, 4 * tile);

    // Walls
    ctx.fillStyle = '#334155';
    for (const wall of scene.walls) {
      ctx.fillRect(wall.x * tile, wall.y * tile, wall.w * tile, wall.h * tile);
      ctx.strokeStyle = '#64748b';
      ctx.strokeRect(wall.x * tile + 0.5, wall.y * tile + 0.5, wall.w * tile - 1, wall.h * tile - 1);
    }

    // Stations
    for (const station of scene.stations) {
      const sx = station.x * tile;
      const sy = station.y * tile;
      const sw = station.w * tile;
      const sh = station.h * tile;
      const near = nearestStation()?.id === station.id;
      ctx.fillStyle =
        station.kind === 'chamber'
          ? '#0f766e'
          : station.kind === 'npc'
            ? '#6d28d9'
            : '#1e3a5f';
      ctx.fillRect(sx + 2, sy + 2, sw - 4, sh - 4);
      ctx.strokeStyle = near ? '#fbbf24' : '#38bdf8';
      ctx.lineWidth = near ? 2 : 1;
      ctx.strokeRect(sx + 2, sy + 2, sw - 4, sh - 4);

      if (station.kind === 'chamber' && chamberMode) {
        ctx.fillStyle =
          chamberMode === 'directional' ? 'rgba(251, 191, 36, 0.45)' : 'rgba(148, 163, 184, 0.35)';
        ctx.fillRect(sx + 8, sy + 8, 10, 14);
        if (chamberMode === 'directional') {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
          ctx.fillRect(sx + 18, sy + 14, 8, 10);
        }
      }

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '9px monospace';
      ctx.fillText(station.label.slice(0, 10), sx + 2, sy - 2);
    }

    // Player (investigator proxy)
    const px = player.x;
    const py = player.y + Math.sin(bob) * 1.5;
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(px, py + 8, player.w, player.h - 6);
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(px + 4, py + 10, player.w - 8, 4);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(px + 6, py + 2, player.w - 12, 8);
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(px + 8, py + 3, player.w - 16, 3);
    void facing;

    // HUD strip on canvas
    ctx.fillStyle = 'rgba(7, 11, 22, 0.82)';
    ctx.fillRect(0, worldH - 28, worldW, 28);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px monospace';
    ctx.fillText(objective.slice(0, 54), 6, worldH - 10);
    if (message) {
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(message.slice(0, 54), 6, worldH - 18);
    }
  }

  function tick(now: number): void {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const speed = tile * 3.5;
    let dx = 0;
    let dy = 0;
    if (keys.has('ArrowLeft') || keys.has('a') || keys.has('A')) dx -= 1;
    if (keys.has('ArrowRight') || keys.has('d') || keys.has('D')) dx += 1;
    if (keys.has('ArrowUp') || keys.has('w') || keys.has('W')) dy -= 1;
    if (keys.has('ArrowDown') || keys.has('s') || keys.has('S')) dy += 1;
    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy) || 1;
      dx = (dx / len) * speed * dt;
      dy = (dy / len) * speed * dt;
      facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'east' : 'west') : dy > 0 ? 'south' : 'north';
      bob += dt * 12;
      const nextX = { ...player, x: player.x + dx };
      if (!blocked(nextX)) player.x = nextX.x;
      const nextY = { ...player, y: player.y + dy };
      if (!blocked(nextY)) player.y = nextY.y;
    }
    draw();
    raf = window.requestAnimationFrame(tick);
  }

  function onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'e' || event.key === 'E' || event.key === 'Enter') {
      event.preventDefault();
      interact();
      return;
    }
    keys.add(event.key);
  }
  function onKeyUp(event: KeyboardEvent): void {
    keys.delete(event.key);
  }
  function onClick(event: MouseEvent): void {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const tx = (event.clientX - rect.left) * scaleX;
    const ty = (event.clientY - rect.top) * scaleY;
    // Tap-to-move toward tile
    const goalX = Math.max(tile, Math.min(worldW - tile * 2, tx - player.w / 2));
    const goalY = Math.max(tile, Math.min(worldH - tile * 2, ty - player.h / 2));
    const step = { ...player, x: goalX, y: goalY };
    if (!blocked(step)) {
      player.x = goalX;
      player.y = goalY;
    }
    const station = nearestStation();
    if (station) interact();
  }

  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('click', onClick);
  raf = window.requestAnimationFrame(tick);
  hooks.onObjective?.(objective);

  return {
    destroy: () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('click', onClick);
    },
    setMessage: (text) => {
      message = text;
    },
    setObjective: (text) => {
      objective = text;
      hooks.onObjective?.(text);
    },
    setChamberPreview: (mode) => {
      chamberMode = mode;
    },
  };
}
