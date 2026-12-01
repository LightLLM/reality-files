import Phaser from 'phaser';
import type { PublicClue, PublicHypothesis } from '../../../shared/types';
import { getPhaserBridge } from '../bridge';
import { showTutorialTip } from '../tutorial';

type HypoVisual = {
  id: string;
  row: Phaser.GameObjects.Rectangle;
  radio: Phaser.GameObjects.Arc;
  label: Phaser.GameObjects.Text;
};

export class DeduceScene extends Phaser.Scene {
  private selectedHypothesisId: string | null = null;
  private hypoVisuals: HypoVisual[] = [];
  private feedback!: Phaser.GameObjects.Text;
  private confirmBtn!: Phaser.GameObjects.Rectangle;
  private confirmGlow!: Phaser.GameObjects.Rectangle;
  private confirmLabel!: Phaser.GameObjects.Text;
  private submitting = false;

  constructor() {
    super('Deduce');
  }

  create(): void {
    const { width, height } = this.scale;
    const bridge = getPhaserBridge();
    const caseData = bridge.getCase();
    const pair = bridge.getPinnedClues();

    // Solid cyber desk — do not use the full baked mock as bg (avoids double UI).
    this.add.rectangle(width / 2, height / 2, width, height, 0x0a121e);
    this.add.rectangle(width / 2, height / 2, width, height, 0x041828, 0.35);
    this.add
      .rectangle(width / 2, height / 2, width - 10, height - 10)
      .setStrokeStyle(3, 0x3dd6c6, 0.85);
    this.add
      .rectangle(width / 2, height / 2, width - 22, height - 22)
      .setStrokeStyle(1, 0x7fd9ff, 0.35);

    this.add.rectangle(28, 22, 34, 34, 0x0b1c28).setStrokeStyle(2, 0x3dd6c6).setOrigin(0, 0);
    this.add
      .text(45, 39, '4', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#e8f7ff',
      })
      .setOrigin(0.5);
    this.add
      .text(72, 28, 'DEDUCTION — CONNECT THE EVIDENCE', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#7fd9ff',
      })
      .setOrigin(0, 0);

    this.drawNotebook(pair.a, pair.b);
    this.drawHypotheses(caseData?.hypotheses ?? []);
    this.drawReconstruction(caseData?.episode ?? 2);
    this.drawConfirm();

    this.feedback = this.add
      .text(width * 0.3, height - 26, '', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '12px',
        color: '#f0c75e',
        wordWrap: { width: width * 0.42 },
      })
      .setOrigin(0.5);

    const back = this.add
      .rectangle(70, height - 26, 100, 28, 0x163344)
      .setStrokeStyle(1, 0x7fd9ff)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(70, height - 26, '← Back', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '12px',
        color: '#e8f7ff',
      })
      .setOrigin(0.5);
    back.on('pointerdown', () => this.scene.start('Explore'));

    showTutorialTip(this, 'deduce');

    const preferred =
      caseData?.hypotheses.find((h) => h.label === 'B') ?? caseData?.hypotheses[0];
    if (preferred) this.selectHypothesis(preferred.id);
  }

  private drawNotebook(a: PublicClue | null, b: PublicClue | null): void {
    const { width, height } = this.scale;
    const bookX = width * 0.3;
    const bookY = height * 0.36;
    const bookW = width * 0.52;
    const bookH = height * 0.4;

    // Page stack / shadow
    this.add.rectangle(bookX + 4, bookY + 5, bookW, bookH, 0x1a1420, 0.45);
    this.add.rectangle(bookX, bookY, bookW, bookH, 0xe8dcc8, 0.98).setStrokeStyle(2, 0xc4b59a);

    // Spiral binding
    const spineX = bookX - bookW * 0.02;
    for (let i = 0; i < 12; i++) {
      const sy = bookY - bookH / 2 + 18 + i * ((bookH - 36) / 11);
      this.add.circle(spineX, sy, 5, 0x4a5568).setStrokeStyle(1, 0x94a3b8);
      this.add.circle(spineX, sy, 2, 0x0a121e);
    }
    this.add.rectangle(bookX, bookY, 3, bookH * 0.9, 0xb8a48a);

    this.drawEvidenceCard(bookX - bookW * 0.23, bookY - 4, a, true);
    this.drawEvidenceCard(bookX + bookW * 0.23, bookY - 4, b, false);

    // Amber connection cord + chain node
    const cord = this.add.graphics();
    cord.lineStyle(4, 0xf0c75e, 0.95);
    cord.lineBetween(bookX - 78, bookY - 4, bookX + 78, bookY - 4);
    this.add.circle(bookX, bookY - 4, 18, 0x041018, 0.98).setStrokeStyle(3, 0xf0c75e);
    this.add
      .text(bookX, bookY - 4, '⛓', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '15px',
        color: '#f0c75e',
      })
      .setOrigin(0.5);
  }

  private drawEvidenceCard(x: number, y: number, clue: PublicClue | null, left: boolean): void {
    this.add.rectangle(x, y, 168, 148, 0xfff8ee, 1).setStrokeStyle(2, 0xd7c7a8);
    this.add
      .text(x, y - 52, clue?.title ?? (left ? 'Evidence A' : 'Evidence B'), {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#1a2336',
        wordWrap: { width: 148 },
        align: 'center',
      })
      .setOrigin(0.5);

    const highlight = this.extractHighlight(clue);
    this.add
      .text(x, y - 6, highlight, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: left ? '#e11d48' : '#0f766e',
      })
      .setOrigin(0.5);

    this.add
      .text(x, y + 42, clue?.summary ?? 'Pin two clues from the investigation.', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '11px',
        color: '#334155',
        wordWrap: { width: 148 },
        align: 'center',
      })
      .setOrigin(0.5);
  }

  private extractHighlight(clue: PublicClue | null): string {
    if (!clue) return '—';
    const time = clue.summary.match(/\d{1,2}:\d{2}/);
    if (time?.[0]) return time[0];
    const offset = clue.summary.match(/-?\d+\s*min/i);
    if (offset?.[0]) {
      const raw = offset[0].replace(/\s+/g, ' ');
      return raw.startsWith('-') || raw.startsWith('+') ? `Offset: ${raw}` : raw;
    }
    const words = clue.title.split(' ');
    return words[words.length - 1] ?? clue.title;
  }

  private drawHypotheses(hypotheses: PublicHypothesis[]): void {
    const { width, height } = this.scale;
    const panelX = width * 0.3;
    const panelY = height * 0.76;
    const panelW = width * 0.52;
    const panelH = 128;

    this.add.rectangle(panelX, panelY, panelW, panelH, 0x041018, 0.94).setStrokeStyle(2, 0x2a4a5c);
    this.add
      .text(panelX - panelW / 2 + 14, panelY - panelH / 2 + 10, 'What explains the anomaly?', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#f0c75e',
      });

    this.hypoVisuals = [];
    hypotheses.slice(0, 4).forEach((hyp, index) => {
      const y = panelY - panelH / 2 + 38 + index * 22;
      const row = this.add
        .rectangle(panelX, y, panelW - 16, 20, 0x0b1c28, 0.35)
        .setStrokeStyle(0, 0x3dd6c6)
        .setInteractive({ useHandCursor: true });
      const radio = this.add.circle(panelX - panelW / 2 + 22, y, 6, 0x163344).setStrokeStyle(2, 0x3dd6c6);
      const label = this.add
        .text(panelX - panelW / 2 + 36, y, `${hyp.label}.  ${hyp.text}`, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '11px',
          color: '#c7dceb',
          wordWrap: { width: panelW - 60 },
        })
        .setOrigin(0, 0.5);

      row.on('pointerdown', () => this.selectHypothesis(hyp.id));
      this.hypoVisuals.push({ id: hyp.id, row, radio, label });
    });
  }

  private selectHypothesis(id: string): void {
    this.selectedHypothesisId = id;
    getPhaserBridge().setSelectedHypothesis(id);
    for (const visual of this.hypoVisuals) {
      const selected = visual.id === id;
      visual.radio.setFillStyle(selected ? 0x3dd6c6 : 0x163344);
      visual.row.setFillStyle(selected ? 0x0f2a38 : 0x0b1c28, selected ? 0.85 : 0.35);
      visual.row.setStrokeStyle(selected ? 2 : 0, 0x3dd6c6);
      visual.label.setColor(selected ? '#e8f7ff' : '#c7dceb');
    }
    this.updateConfirmEnabled();
  }

  private drawReconstruction(episode: number): void {
    const { width, height } = this.scale;
    const x = width * 0.78;
    const y = height * 0.42;
    const w = width * 0.28;
    const h = height * 0.55;

    this.add.rectangle(x, y, w, h, 0x041018, 0.94).setStrokeStyle(2, 0x3dd6c6);
    this.add
      .text(x - w / 2 + 12, y - h / 2 + 12, '🚐  REALITY RECONSTRUCTION', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#7fd9ff',
      });

    const steps: Array<[string, string, string]> =
      episode === 1
        ? [
            ['06:40 Anomaly', 'First shadow loss', '#7fd9ff'],
            ['07:10 Residue', 'Platform B compound', '#7fd9ff'],
            ['07:40 Emitter', 'Modified frequency', '#f0c75e'],
            ['08:20 Citywide', 'Shadow loss confirmed', '#f0c75e'],
            ['Conclusion', 'Anti-shadow light', '#3dd6c6'],
          ]
        : episode === 2
          ? [
              ['19:05 Departure', 'Civic time', '#7fd9ff'],
              ['+24 min', 'Journey duration', '#9ec9da'],
              ['19:29 Actual arrival', 'Civic time', '#7fd9ff'],
              ['−48 min offset', 'Destination local', '#f0c75e'],
              ['18:41 Displayed', 'Platform time', '#f0c75e'],
            ]
          : episode === 3
            ? [
                ['Masthead date', 'tomorrow claim', '#7fd9ff'],
                ['Press schedule', 'printed today', '#7fd9ff'],
                ['Metadata tag', 'DRAFT-FICTION', '#f0c75e'],
                ['Wire check', 'never released', '#f0c75e'],
                ['Conclusion', 'exhibit prop', '#3dd6c6'],
              ]
            : episode === 4
              ? [
                  ['Plan created', 'before event', '#7fd9ff'],
                  ['Prediction output', 'wired to actuator', '#7fd9ff'],
                  ['Linked run', 'violet forced', '#f0c75e'],
                  ['Isolated run', 'manual wins', '#f0c75e'],
                  ['Conclusion', 'feedback loop', '#3dd6c6'],
                ]
              : [
                  ['Evidence A', 'pinned', '#7fd9ff'],
                  ['Evidence B', 'pinned', '#7fd9ff'],
                  ['Hypothesis', 'selected', '#f0c75e'],
                  ['Causal chain', 'reconstructed', '#f0c75e'],
                  ['Verdict', 'confirm below', '#3dd6c6'],
                ];

    steps.forEach(([title, sub, color], index) => {
      const sy = y - h / 2 + 48 + index * 42;
      const last = index === steps.length - 1;
      this.add.circle(x - w / 2 + 22, sy, last ? 7 : 5, last ? 0xf0c75e : 0x3dd6c6);
      if (index < steps.length - 1) {
        this.add.rectangle(x - w / 2 + 22, sy + 21, 2, 28, 0x2a4a5c);
      }
      this.add.text(x - w / 2 + 38, sy - 6, title, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color,
      });
      this.add.text(x - w / 2 + 38, sy + 10, sub, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '10px',
        color: '#9ec9da',
      });
    });
  }

  private drawConfirm(): void {
    const { width, height } = this.scale;
    const cx = width * 0.78;
    const cy = height - 36;

    this.confirmGlow = this.add.rectangle(cx, cy, 210, 48, 0x1ec8b8, 0.25);
    this.confirmBtn = this.add
      .rectangle(cx, cy, 200, 42, 0x1ec8b8)
      .setStrokeStyle(2, 0xa8fff4)
      .setInteractive({ useHandCursor: true });
    this.confirmLabel = this.add
      .text(cx, cy, '✓  CONFIRM DEDUCTION', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#042028',
      })
      .setOrigin(0.5);

    this.confirmBtn.on('pointerover', () => {
      this.confirmBtn.setFillStyle(0x3ad8c8);
      this.confirmGlow.setAlpha(0.45);
    });
    this.confirmBtn.on('pointerout', () => {
      this.confirmBtn.setFillStyle(0x1ec8b8);
      this.confirmGlow.setAlpha(0.25);
    });
    this.confirmBtn.on('pointerdown', () => {
      void this.submit();
    });

    this.tweens.add({
      targets: [this.confirmBtn, this.confirmLabel, this.confirmGlow],
      scaleX: 1.04,
      scaleY: 1.04,
      duration: 600,
      yoyo: true,
      repeat: 2,
    });

    this.updateConfirmEnabled();
  }

  private updateConfirmEnabled(): void {
    const pair = getPhaserBridge().getPinnedClues();
    const ready = Boolean(pair.a && pair.b && this.selectedHypothesisId) && !this.submitting;
    const alpha = ready ? 1 : 0.45;
    this.confirmBtn.setAlpha(alpha);
    this.confirmLabel.setAlpha(alpha);
    this.confirmGlow.setAlpha(ready ? 0.25 : 0.08);
  }

  private async submit(): Promise<void> {
    if (this.submitting || !this.selectedHypothesisId) return;
    const bridge = getPhaserBridge();
    const pair = bridge.getPinnedClues();
    if (!pair.a || !pair.b) {
      this.feedback.setText('Pin two evidence cards first.');
      return;
    }

    this.submitting = true;
    this.updateConfirmEnabled();
    this.feedback.setText('Evaluating deduction…');

    const result = await bridge.submitDeduction(this.selectedHypothesisId, [pair.a.id, pair.b.id]);
    this.submitting = false;
    this.updateConfirmEnabled();

    if (!result.ok) {
      this.feedback.setColor('#fb7185');
      this.feedback.setText(result.message);
      return;
    }

    this.feedback.setColor(result.correct ? '#3dd6c6' : '#f0c75e');
    this.feedback.setText(result.message);
  }
}
