import Phaser from 'phaser';
import type {
  Case001ExperimentState,
  Case002ExperimentState,
  Case003ExperimentState,
  ExperimentPanel,
} from '../../../shared/simulation';
import { getPhaserBridge } from '../bridge';
import { beatSeen, showTutorialTip, tutorialDone } from '../tutorial';

export class ExperimentScene extends Phaser.Scene {
  private dialogueText!: Phaser.GameObjects.Text;
  private statusFlags!: Phaser.GameObjects.Text;
  private panel = 'clock' as ExperimentPanel;

  constructor() {
    super('Experiment');
  }

  create(): void {
    const { width, height } = this.scale;
    const bridge = getPhaserBridge();
    const episode = bridge.getScene()?.episode ?? 2;
    this.panel = bridge.getScene()?.experimentPanel ?? 'clock';

    const bgKey =
      episode === 1 && this.textures.exists('sb-experiment-case001')
        ? 'sb-experiment-case001'
        : episode === 3 && this.textures.exists('sb-experiment-case003')
          ? 'sb-experiment-case003'
          : this.textures.exists('sb-experiment-lab')
            ? 'sb-experiment-lab'
            : 'sb-experiment';
    const bg = this.add.image(width / 2, height / 2, bgKey);
    bg.setDisplaySize(width, height);
    this.add.rectangle(width / 2, height / 2, width, height, 0x041018, 0.28);

    // Outer neon frame like the mockup
    this.add.rectangle(width / 2, height / 2, width - 10, height - 10).setStrokeStyle(3, 0x3dd6c6, 0.85);
    this.add.rectangle(width / 2, height / 2, width - 22, height - 22).setStrokeStyle(1, 0x7fd9ff, 0.45);

    this.add
      .rectangle(28, 28, 36, 36, 0x0b1c28)
      .setStrokeStyle(2, 0x3dd6c6)
      .setOrigin(0, 0);
    this.add
      .text(46, 46, '3', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#e8f7ff',
      })
      .setOrigin(0.5);

    this.add
      .text(72, 22, this.headerFor(this.panel), {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        color: '#7fd9ff',
      })
      .setOrigin(0, 0);

    this.add
      .text(72, 42, bridge.getScene()?.objective ?? 'Run the decisive compare.', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '13px',
        color: '#c7dceb',
        wordWrap: { width: width * 0.42 },
      })
      .setOrigin(0, 0);

    // Hero reading the case files at the console
    if (this.textures.exists('investigator-back')) {
      this.add
        .image(width * 0.38, height * 0.58, 'investigator-back')
        .setDisplaySize(110, 150)
        .setOrigin(0.5, 1)
        .setDepth(5);
    } else {
      this.add
        .image(width * 0.38, height * 0.58, 'investigator-walk', 0)
        .setDisplaySize(72, 96)
        .setOrigin(0.5, 1)
        .setDepth(5);
    }

    this.addCaseFilePanel();
    this.addPlaybackControls();
    this.addDialogueBox();
    this.addNavButtons();

    showTutorialTip(this, 'experiment', {
      onContinue: () => {
        bridge.showToast('Read the case file, then record both compare modes.');
      },
    });

    this.refreshStatus();
  }

  private headerFor(panel: ExperimentPanel): string {
    if (panel === 'lamp') return 'CONTROLLED EXPERIMENT — LAMP LINK TEST';
    if (panel === 'clock') return 'CONTROLLED EXPERIMENT — REPLAY THE JOURNEY';
    if (panel === 'lighting') return 'CONTROLLED EXPERIMENT — ANALYZE THE RESIDUE';
    return `CONTROLLED EXPERIMENT — ${panel.toUpperCase()}`;
  }

  private addCaseFilePanel(): void {
    const { width, height } = this.scale;
    const panelX = width * 0.72;
    const panelY = height * 0.38;
    const panelW = Math.min(300, width * 0.34);
    const panelH = 210;

    this.add
      .rectangle(panelX, panelY, panelW, panelH, 0x041018, 0.92)
      .setStrokeStyle(2, 0x3dd6c6)
      .setDepth(8);

    const title =
      this.panel === 'lamp'
        ? 'CASE FILE // LAMP LINK'
        : this.panel === 'lighting'
          ? 'LIGHT RESIDUE ANALYSIS'
          : 'CHRONORAIL SIMULATION';
    this.add
      .text(panelX - panelW / 2 + 14, panelY - panelH / 2 + 12, title, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#7fd9ff',
      })
      .setDepth(9);

    const rows =
      this.panel === 'lamp'
        ? ([
            ['Predicted colour', 'violet', '#a78bfa'],
            ['Linked mode', 'can override', '#7fd9ff'],
            ['Isolated mode', 'manual only', '#7fd9ff'],
            ['Goal', 'record both', '#f0c75e'],
          ] as const)
        : this.panel === 'lighting'
          ? ([
              ['Composition', '68% unknown', '#a78bfa'],
              ['Energy signature', 'Anomalous', '#f0c75e'],
              ['Light behavior', 'Absorbs shadow', '#fb7185'],
              ['Database match', 'No match', '#7fd9ff'],
            ] as const)
          : ([
              ['Departure (Civic)', '19:05', '#7fd9ff'],
              ['Actual Arrival', '19:29', '#7fd9ff'],
              ['Displayed Arrival', '18:41', '#f0c75e'],
              ['Destination Offset', '−48 min', '#f0c75e'],
            ] as const);

    rows.forEach(([label, value, color], index) => {
      const y = panelY - panelH / 2 + 48 + index * 36;
      this.add
        .text(panelX - panelW / 2 + 14, y, label, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '12px',
          color: '#9ec9da',
        })
        .setDepth(9);
      this.add
        .text(panelX + panelW / 2 - 14, y, value, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '14px',
          fontStyle: 'bold',
          color,
        })
        .setOrigin(1, 0)
        .setDepth(9);
    });
  }

  private addPlaybackControls(): void {
    const { width, height } = this.scale;
    const bridge = getPhaserBridge();
    const y = height * 0.68;
    const barW = Math.min(420, width * 0.55);
    this.add
      .rectangle(width * 0.38, y, barW, 52, 0x041018, 0.9)
      .setStrokeStyle(2, 0x2a4a5c)
      .setDepth(8);

    if (this.panel === 'clock') {
      this.makeControl(width * 0.38 - 130, y, '⏪ Faulty', () => {
        void bridge.postAction({ type: 'SET_CLOCK_MODE', mode: 'faulty' }).then(() => this.refreshStatus());
      });
      this.makeControl(width * 0.38, y, '▶ Record', () => {
        void bridge.postAction({ type: 'RECORD_CLOCK_OBSERVATION' }).then(() => {
          this.flashComplete();
          this.refreshStatus();
        });
      }, true);
      this.makeControl(width * 0.38 + 130, y, 'Reference ⏩', () => {
        void bridge.postAction({ type: 'SET_CLOCK_MODE', mode: 'reference' }).then(() => this.refreshStatus());
      });
      return;
    }

    if (this.panel === 'lamp') {
      this.makeControl(width * 0.38 - 130, y, 'Linked', () => {
        void bridge.postAction({ type: 'SET_LAMP_LINK', mode: 'linked' }).then(() => this.refreshStatus());
      });
      this.makeControl(width * 0.38, y, '▶ Record', () => {
        void bridge.postAction({ type: 'RECORD_LAMP_OBSERVATION' }).then(() => {
          this.flashComplete();
          this.refreshStatus();
        });
      }, true);
      this.makeControl(width * 0.38 + 130, y, 'Isolated', () => {
        void bridge.postAction({ type: 'SET_LAMP_LINK', mode: 'isolated' }).then(() => this.refreshStatus());
      });
      return;
    }

    if (this.panel === 'lighting') {
      this.makeControl(width * 0.38 - 130, y, 'Directional', () => {
        void bridge
          .postAction({ type: 'SET_CHAMBER_LIGHT_MODE', mode: 'directional' })
          .then(() => this.refreshStatus());
      });
      this.makeControl(width * 0.38, y, '▶ Record', () => {
        void bridge.postAction({ type: 'RECORD_CHAMBER_OBSERVATION' }).then(() => {
          this.flashComplete();
          this.refreshStatus();
        });
      }, true);
      this.makeControl(width * 0.38 + 130, y, 'Diffuse', () => {
        void bridge
          .postAction({ type: 'SET_CHAMBER_LIGHT_MODE', mode: 'diffuse' })
          .then(() => this.refreshStatus());
      });
      return;
    }

    this.add
      .text(width * 0.38, y, `Panel: ${this.panel} — use HTML controls below if needed`, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '12px',
        color: '#c7dceb',
      })
      .setOrigin(0.5)
      .setDepth(9);
  }

  private makeControl(x: number, y: number, label: string, action: () => void, primary = false): void {
    const btn = this.add
      .rectangle(x, y, primary ? 120 : 110, 36, primary ? 0x1ec8b8 : 0x163344)
      .setStrokeStyle(2, primary ? 0xa8fff4 : 0x3dd6c6)
      .setInteractive({ useHandCursor: true })
      .setDepth(9);
    this.add
      .text(x, y, label, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '12px',
        fontStyle: primary ? 'bold' : 'normal',
        color: primary ? '#042028' : '#e8f7ff',
      })
      .setOrigin(0.5)
      .setDepth(10);
    btn.on('pointerdown', action);
  }

  private addDialogueBox(): void {
    const { width, height } = this.scale;
    const boxY = height - 78;
    const boxW = width - 40;

    this.add
      .rectangle(width / 2, boxY, boxW, 88, 0x041018, 0.94)
      .setStrokeStyle(2, 0x3dd6c6)
      .setDepth(12);

    if (this.textures.exists('investigator-bust')) {
      this.add
        .image(48, boxY, 'investigator-bust')
        .setDisplaySize(56, 56)
        .setDepth(13);
      this.add
        .rectangle(48, boxY, 60, 60)
        .setStrokeStyle(2, 0x3dd6c6)
        .setDepth(12);
    }

    this.add
      .text(90, boxY - 28, 'INVESTIGATOR — CASE FILE', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '11px',
        color: '#7fd9ff',
      })
      .setDepth(13);

    const intro =
      this.panel === 'lamp'
        ? 'Reading the lamp case file… Predicted violet only holds when the link is on. Isolate it and compare.'
        : this.panel === 'lighting'
          ? 'The residue reacts to light by absorbing shadows instead of casting them. Record directional and diffuse modes.'
          : 'Running the journey with the station data… Actual arrival is 19:29, but the platform displays 18:41. That’s a −48 minute offset.';

    this.dialogueText = this.add
      .text(90, boxY - 8, intro, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '13px',
        color: '#e8f7ff',
        wordWrap: { width: boxW - 200 },
      })
      .setDepth(13);

    this.statusFlags = this.add
      .text(90, boxY + 28, '', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '11px',
        color: '#f0c75e',
      })
      .setDepth(13);
  }

  private addNavButtons(): void {
    const { width, height } = this.scale;
    const bridge = getPhaserBridge();

    const back = this.add
      .rectangle(90, height - 18, 120, 28, 0x163344)
      .setStrokeStyle(1, 0x7fd9ff)
      .setInteractive({ useHandCursor: true })
      .setDepth(14);
    this.add
      .text(90, height - 18, '← Station', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '12px',
        color: '#e8f7ff',
      })
      .setOrigin(0.5)
      .setDepth(15);
    back.on('pointerdown', () => this.scene.start('Explore'));

    const deduce = this.add
      .rectangle(width - 100, height - 18, 150, 28, 0x1ec8b8)
      .setStrokeStyle(1, 0xa8fff4)
      .setInteractive({ useHandCursor: true })
      .setDepth(14);
    this.add
      .text(width - 100, height - 18, 'Open Deduce', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#042028',
      })
      .setOrigin(0.5)
      .setDepth(15);
    deduce.on('pointerdown', () => {
      const openDeduce = () => {
        void bridge.postAction({ type: 'OPEN_DEDUCE' });
        bridge.openDeduce();
      };
      if (tutorialDone() || beatSeen('deduce')) {
        openDeduce();
        return;
      }
      showTutorialTip(this, 'deduce', { onContinue: openDeduce });
    });
  }

  private flashComplete(): void {
    const bridge = getPhaserBridge();
    const sim = bridge.getSimulation();
    if (!sim?.canDeduce) return;
    bridge.showToast('Decisive evidence verified. Deduction unlocked.');
    this.dialogueText.setText(
      'Case file confirmed. Both compares recorded — open Deduce and connect the evidence.'
    );
    const { width, height } = this.scale;
    const flash = this.add.rectangle(width / 2, height / 2, width, height, 0x3dd6c6, 0.16).setDepth(20);
    this.tweens.add({
      targets: flash,
      alpha: 0,
      duration: 480,
      onComplete: () => flash.destroy(),
    });
  }

  private refreshStatus(): void {
    const bridge = getPhaserBridge();
    const sim = bridge.getSimulation();

    if (sim?.lastMessage) {
      this.dialogueText.setText(sim.lastMessage);
    }

    if (this.panel === 'lamp') {
      const experiment = sim?.experimentState as Case003ExperimentState | undefined;
      this.statusFlags.setText(
        experiment
          ? `Link: ${experiment.linkMode} · Manual: ${experiment.manualColor} · Linked saved: ${experiment.recordedLinked ? 'yes' : 'no'} · Isolated saved: ${experiment.recordedIsolated ? 'yes' : 'no'}`
          : ''
      );
      return;
    }

    if (this.panel === 'lighting') {
      const experiment = sim?.experimentState as Case001ExperimentState | undefined;
      this.statusFlags.setText(
        experiment
          ? `Mode: ${experiment.chamberLightMode} · Directional saved: ${experiment.recordedDirectional ? 'yes' : 'no'} · Diffuse saved: ${experiment.recordedDiffuse ? 'yes' : 'no'}`
          : ''
      );
      return;
    }

    const experiment = sim?.experimentState as Case002ExperimentState | undefined;
    this.statusFlags.setText(
      experiment
        ? `Mode: ${experiment.displayMode} · Faulty saved: ${experiment.recordedFaulty ? 'yes' : 'no'} · Reference saved: ${experiment.recordedReference ? 'yes' : 'no'}`
        : ''
    );
  }
}
