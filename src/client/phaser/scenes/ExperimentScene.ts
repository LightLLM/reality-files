import Phaser from 'phaser';
import type { Case002ExperimentState } from '../../../shared/simulation';
import { getPhaserBridge } from '../bridge';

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
      .text(20, 16, '3  CONTROLLED EXPERIMENT — REPLAY THE JOURNEY', {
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

    // Journey readout matching Case 002 storyboard numbers
    const rows = [
      ['Departure', '19:05'],
      ['Actual arrival', '19:29'],
      ['Displayed arrival', '18:41'],
      ['Destination offset', '−48 min'],
    ] as const;
    rows.forEach(([label, value], index) => {
      const y = 110 + index * 28;
      this.add.text(36, y, label, { fontFamily: 'Segoe UI, sans-serif', fontSize: '14px', color: '#9ec9da' });
      this.add
        .text(width - 36, y, value, {
          fontFamily: 'Segoe UI, sans-serif',
          fontSize: '14px',
          color: '#f0c75e',
        })
        .setOrigin(1, 0);
    });

    this.status = this.add
      .text(20, height - 150, '', {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        color: '#c7dceb',
        wordWrap: { width: width - 40 },
      })
      .setOrigin(0, 0);

    if (panel === 'clock') {
      this.addClockControls();
    } else {
      this.addGenericNote(panel);
    }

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
      void bridge.postAction({ type: 'OPEN_DEDUCE' });
      bridge.openDeduce();
    });

    this.refreshStatus();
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
        this.refreshStatus();
        const sim = bridge.getSimulation();
        if (sim?.canDeduce) {
          bridge.showToast('E5 verified. Deduction unlocked.');
        }
      });
    });
  }

  private addGenericNote(panel: string): void {
    this.add
      .text(36, 250, `Experiment panel: ${panel}. Use the HTML controls below if needed, or return to station.`, {
        fontFamily: 'Segoe UI, sans-serif',
        fontSize: '14px',
        color: '#c7dceb',
        wordWrap: { width: this.scale.width - 72 },
      })
      .setOrigin(0, 0);
  }

  private refreshStatus(): void {
    const bridge = getPhaserBridge();
    const sim = bridge.getSimulation();
    const experiment = sim?.experimentState as Case002ExperimentState | undefined;
    const toast = sim?.lastMessage ?? 'Compare faulty vs reference displays, then record both.';
    const flags = experiment
      ? `Faulty recorded: ${experiment.recordedFaulty ? 'yes' : 'no'} · Reference recorded: ${experiment.recordedReference ? 'yes' : 'no'}`
      : '';
    this.status.setText(`${toast}\n${flags}`);
  }
}
