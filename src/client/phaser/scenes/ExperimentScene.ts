import Phaser from 'phaser';
import type {
  Case002ExperimentState,
  Case003ExperimentState,
  ExperimentPanel,
} from '../../../shared/simulation';
import { getPhaserBridge } from '../bridge';
import { beatSeen, showTutorialTip, tutorialDone } from '../tutorial';

export class ExperimentScene extends Phaser.Scene {
  private status!: Phaser.GameObjects.Text;

  constructor() {
    super('Experiment');
  }

  create(): void {
    const { width, height } = this.scale;
    const bridge = getPhaserBridge();
    const panel = bridge.getScene()?.experimentPanel ?? 'clock';

    const bg = this.add.image(width / 2, height / 2, 'sb-experiment');
    bg.setScale(Math.max(width / bg.width, height / bg.height));
    this.add.rectangle(width / 2, height / 2, width, height, 0x041018, 0.72);

    this.add
      .text(20, 16, this.headerFor(panel), {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        color: '#7fd9ff',
      })
      .setOrigin(0, 0);

    this.add
      .text(20, 48, bridge.getScene()?.objective ?? 'Run the decisive compare.', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '18px',
        color: '#e8f7ff',
        wordWrap: { width: width - 40 },
      })
      .setOrigin(0, 0);

    this.renderReadout(panel);

    this.status = this.add
      .text(20, height - 150, '', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        color: '#c7dceb',
        wordWrap: { width: width - 40 },
      })
      .setOrigin(0, 0);

    if (panel === 'clock') this.addClockControls();
    else if (panel === 'lamp') this.addLampControls();
    else this.addGenericNote(panel);

    showTutorialTip(this, 'experiment', {
      onContinue: () => {
        bridge.showToast('Record both compare modes to unlock Deduce.');
      },
    });

    const back = this.add
      .rectangle(90, height - 36, 140, 40, 0x163344)
      .setStrokeStyle(2, 0x7fd9ff)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(90, height - 36, '← Station', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        color: '#e8f7ff',
      })
      .setOrigin(0.5);
    back.on('pointerdown', () => this.scene.start('Explore'));

    const deduce = this.add
      .rectangle(width - 110, height - 36, 180, 40, 0x1ec8b8)
      .setStrokeStyle(2, 0xa8fff4)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(width - 110, height - 36, 'Open Deduce', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#042028',
      })
      .setOrigin(0.5);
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

    this.refreshStatus();
  }

  private headerFor(panel: ExperimentPanel): string {
    if (panel === 'lamp') return '3  CONTROLLED EXPERIMENT — LAMP LINK TEST';
    if (panel === 'clock') return '3  CONTROLLED EXPERIMENT — REPLAY THE JOURNEY';
    return `3  CONTROLLED EXPERIMENT — ${panel.toUpperCase()}`;
  }

  private renderReadout(panel: ExperimentPanel): void {
    const { width } = this.scale;
    if (panel === 'clock') {
      const rows = [
        ['Departure', '19:05'],
        ['Actual arrival', '19:29'],
        ['Displayed arrival', '18:41'],
        ['Destination offset', '−48 min'],
      ] as const;
      rows.forEach(([label, value], index) => {
        const y = 110 + index * 28;
        this.add.text(36, y, label, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '14px',
          color: '#9ec9da',
        });
        this.add
          .text(width - 36, y, value, {
            fontFamily: 'Segoe UI, sans-serif',
            fontSize: '14px',
            color: '#f0c75e',
          })
          .setOrigin(1, 0);
      });
      return;
    }

    if (panel === 'lamp') {
      const rows = [
        ['Predicted colour', 'violet'],
        ['Linked mode', 'prediction can override'],
        ['Isolated mode', 'manual colour only'],
        ['Goal', 'record both link states'],
      ] as const;
      rows.forEach(([label, value], index) => {
        const y = 110 + index * 28;
        this.add.text(36, y, label, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '14px',
          color: '#9ec9da',
        });
        this.add
          .text(width - 36, y, value, {
            fontFamily: 'Segoe UI, sans-serif',
            fontSize: '14px',
            color: '#a78bfa',
          })
          .setOrigin(1, 0);
      });
    }
  }

  private addClockControls(): void {
    const { width } = this.scale;
    const bridge = getPhaserBridge();
    const make = (x: number, label: string, action: () => void) => {
      const btn = this.add
        .rectangle(x, 260, 150, 40, 0x1a3340)
        .setStrokeStyle(2, 0x3dd6c6)
        .setInteractive({ useHandCursor: true });
      this.add
        .text(x, 260, label, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '13px',
          color: '#e8f7ff',
        })
        .setOrigin(0.5);
      btn.on('pointerdown', () => {
        action();
        this.refreshStatus();
      });
    };

    make(width * 0.2, 'Faulty display', () => {
      void bridge.postAction({ type: 'SET_CLOCK_MODE', mode: 'faulty' });
    });
    make(width * 0.45, 'Reference', () => {
      void bridge.postAction({ type: 'SET_CLOCK_MODE', mode: 'reference' });
    });
    make(width * 0.7, 'Record', () => {
      void bridge.postAction({ type: 'RECORD_CLOCK_OBSERVATION' }).then(() => {
        this.flashComplete();
        this.refreshStatus();
      });
    });
  }

  private addLampControls(): void {
    const { width } = this.scale;
    const bridge = getPhaserBridge();
    const make = (x: number, y: number, label: string, action: () => void, w = 140) => {
      const btn = this.add
        .rectangle(x, y, w, 40, 0x1a3340)
        .setStrokeStyle(2, 0xa78bfa)
        .setInteractive({ useHandCursor: true });
      this.add
        .text(x, y, label, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '13px',
          color: '#e8f7ff',
        })
        .setOrigin(0.5);
      btn.on('pointerdown', () => {
        action();
        this.refreshStatus();
      });
    };

    make(width * 0.22, 250, 'Linked', () => {
      void bridge.postAction({ type: 'SET_LAMP_LINK', mode: 'linked' });
    });
    make(width * 0.42, 250, 'Isolated', () => {
      void bridge.postAction({ type: 'SET_LAMP_LINK', mode: 'isolated' });
    });
    make(width * 0.68, 250, 'Record', () => {
      void bridge.postAction({ type: 'RECORD_LAMP_OBSERVATION' }).then(() => {
        this.flashComplete();
        this.refreshStatus();
      });
    }, 150);

    make(width * 0.22, 300, 'Violet', () => {
      void bridge.postAction({ type: 'SET_MANUAL_COLOR', color: 'violet' });
    }, 120);
    make(width * 0.42, 300, 'Amber', () => {
      void bridge.postAction({ type: 'SET_MANUAL_COLOR', color: 'amber' });
    }, 120);
    make(width * 0.62, 300, 'Cyan', () => {
      void bridge.postAction({ type: 'SET_MANUAL_COLOR', color: 'cyan' });
    }, 120);
  }

  private flashComplete(): void {
    const bridge = getPhaserBridge();
    const sim = bridge.getSimulation();
    if (!sim?.canDeduce) return;
    bridge.showToast('Decisive evidence verified. Deduction unlocked.');
    const { width, height } = this.scale;
    const flash = this.add.rectangle(width / 2, height / 2, width, height, 0x3dd6c6, 0.18);
    this.tweens.add({
      targets: flash,
      alpha: 0,
      duration: 480,
      onComplete: () => flash.destroy(),
    });
  }

  private addGenericNote(panel: string): void {
    this.add
      .text(
        36,
        250,
        `Experiment panel: ${panel}. Controls are available in the HTML strip below if this case uses an advanced rig.`,
        {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '14px',
          color: '#c7dceb',
          wordWrap: { width: this.scale.width - 72 },
        }
      )
      .setOrigin(0, 0);
  }

  private refreshStatus(): void {
    const bridge = getPhaserBridge();
    const sim = bridge.getSimulation();
    const panel = bridge.getScene()?.experimentPanel ?? 'clock';
    const toast = sim?.lastMessage ?? 'Run both compares, then record.';

    if (panel === 'lamp') {
      const experiment = sim?.experimentState as Case003ExperimentState | undefined;
      const flags = experiment
        ? `Link: ${experiment.linkMode} · Manual: ${experiment.manualColor} · Linked: ${experiment.recordedLinked ? 'yes' : 'no'} · Isolated: ${experiment.recordedIsolated ? 'yes' : 'no'}`
        : '';
      this.status.setText(`${toast}\n${flags}`);
      return;
    }

    const experiment = sim?.experimentState as Case002ExperimentState | undefined;
    const flags = experiment
      ? `Faulty recorded: ${experiment.recordedFaulty ? 'yes' : 'no'} · Reference recorded: ${experiment.recordedReference ? 'yes' : 'no'}`
      : '';
    this.status.setText(`${toast}\n${flags}`);
  }
}
