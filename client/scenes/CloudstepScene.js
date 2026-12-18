export default class CloudstepScene extends Phaser.Scene {
  constructor() {
    super({ key: 'CloudstepScene' });
  }

  preload() {
    this.load.image(
      'cloudstep_bg',
      'assets/world/cloudstep-islands.png'
    );
  }

  create() {
    this.roundIndex = 0;
    this.busy = false;
    this.finished = false;
    this.controls = [];
    this.platforms = [];

    this.rounds = [
      { start: 0, stop: 10, step: 2, options: [1, 2, 3] },
      { start: 1, stop: 11, step: 3, options: [2, 3, 4] },
      { start: 2, stop: 12, step: 4, options: [3, 4, 5] },
    ];

    this.cameras.main.setBackgroundColor('#8ed9f5');

    if (this.textures.exists('cloudstep_bg')) {
      this.add.image(400, 250, 'cloudstep_bg')
        .setDisplaySize(800, 500);
    }

    // Leave the top-left clear for the music control.
    this.add.rectangle(400, 24, 800, 48, 0x173850, 0.94);

    this.add.text(410, 24, 'CLOUDSTEP ISLANDS', {
      fontFamily: 'Courier New',
      fontSize: '19px',
      fontStyle: 'bold',
      color: '#d8fff5',
    }).setOrigin(0.5);

    this.makeButton(
      747, 24, 76, 30, 'Exit',
      () => this.scene.start('MapScene')
    );

    this.add.rectangle(400, 145, 580, 58, 0xf1fcff, 0.95)
      .setStrokeStyle(2, 0x669bb5);

    this.objective = this.add.text(400, 133, '', {
      fontFamily: 'Courier New',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#173850',
    }).setOrigin(0.5);

    this.add.text(
      400, 158,
      'Choose a step size to power only the target platforms.',
      {
        fontFamily: 'Courier New',
        fontSize: '11px',
        color: '#34556b',
      }
    ).setOrigin(0.5);

    // Each numbered platform represents a possible loop value.
    for (let value = 0; value < 12; value++) {
      const x = 70 + value * 60;

      this.add.ellipse(x, 264, 53, 14, 0x6e76ab, 0.25);

      const rock = this.add.triangle(
        x, 255,
        0, 0,
        44, 0,
        22, 28,
        0x9d94c5
      );

      const platform = this.add.rectangle(
        x, 238, 48, 29, 0xdceaf1
      ).setStrokeStyle(2, 0x7897ad);

      const label = this.add.text(x, 238, String(value), {
        fontFamily: 'Courier New',
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#173850',
      }).setOrigin(0.5);

      this.platforms.push({ rock, platform, label });
    }

    // A small travelling light shows the loop visiting platforms.
    this.traveller = this.add.circle(70, 207, 8, 0xffc970)
      .setStrokeStyle(2, 0xffffff)
      .setDepth(5)
      .setVisible(false);

    this.sequenceText = this.add.text(400, 291, '', {
      fontFamily: 'Courier New',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#173850',
      backgroundColor: '#effcff',
      padding: { x: 10, y: 5 },
    }).setOrigin(0.5);

    // Compact puzzle panel.
    this.add.rectangle(400, 395, 710, 154, 0x173850, 0.96)
      .setStrokeStyle(2, 0x91dfd1);

    this.progress = this.add.text(65, 334, '', {
      fontFamily: 'Courier New',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#a5f5df',
    });

    this.add.text(
      65, 360,
      'Step controls the jump.\nStop is not included.',
      {
        fontFamily: 'Courier New',
        fontSize: '12px',
        color: '#ffffff',
        lineSpacing: 5,
      }
    );

    this.codeText = this.add.text(405, 335, '', {
      fontFamily: 'Courier New',
      fontSize: '16px',
      color: '#ffe2a0',
      lineSpacing: 5,
    });

    this.feedback = this.add.text(400, 452, '', {
      fontFamily: 'Courier New',
      fontSize: '11px',
      color: '#ffffff',
      align: 'center',
      wordWrap: { width: 660 },
    }).setOrigin(0.5);

    this.showRound();
  }

  makeButton(
    x, y, width, height, label, callback, depth = 10
  ) {
    const bg = this.add.rectangle(
      x, y, width, height, 0x9aead6
    ).setDepth(depth).setStrokeStyle(1, 0x4c9f9a);

    const text = this.add.text(x, y, label, {
      fontFamily: 'Courier New',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#173850',
    }).setOrigin(0.5).setDepth(depth + 1);

    const zone = this.add.zone(x, y, width, height)
      .setDepth(depth + 2)
      .setInteractive({ useHandCursor: true });

    zone.on('pointerover', () => bg.setFillStyle(0xc5fff0));
    zone.on('pointerout', () => bg.setFillStyle(0x9aead6));
    zone.on('pointerdown', callback);

    return [bg, text, zone];
  }

  clearControls() {
    this.controls.forEach(object => object.destroy());
    this.controls = [];
  }

  getValues(start, stop, step) {
    const values = [];

    for (let i = start; i < stop; i += step) {
      values.push(i);
    }

    return values;
  }

  showRound() {
    this.clearControls();
    this.busy = false;
    this.traveller.setVisible(false);

    const round = this.rounds[this.roundIndex];
    this.targetValues = this.getValues(
      round.start, round.stop, round.step
    );

    this.platforms.forEach(({ platform, label }, value) => {
      const target = this.targetValues.includes(value);

      platform.setFillStyle(target ? 0xffe3a0 : 0xdceaf1);
      platform.setStrokeStyle(
        target ? 3 : 2,
        target ? 0xc18b3d : 0x7897ad
      );

      label.setColor('#173850');
    });

    this.objective.setText(
      `TARGET PLATFORMS: ${this.targetValues.join(', ')}`
    );

    this.progress.setText(
      `BRIDGE ${this.roundIndex + 1} / ${this.rounds.length}`
    );

    this.sequenceText.setText(
      'Gold platforms mark the path you need to power.'
    );

    this.codeText.setText(
      `for i in range(${round.start}, ${round.stop}, ???):\n` +
      '    activate_platform(i)'
    );

    this.feedback.setColor('#ffffff').setText(
      'How far apart are the target platform numbers?'
    );

    round.options.forEach((value, index) => {
      this.controls.push(...this.makeButton(
        290 + index * 110,
        416,
        82,
        34,
        String(value),
        () => this.checkStep(value)
      ));
    });
  }

  checkStep(value) {
    if (this.busy || this.finished) return;

    const round = this.rounds[this.roundIndex];

    if (value !== round.step) {
      const attempted = this.getValues(
        round.start, round.stop, value
      );

      this.feedback.setColor('#ffd19b').setText(
        `Step ${value} gives ${attempted.join(', ')}. ` +
        'Compare that with the target path!'
      );

      return;
    }

    this.busy = true;

    this.controls.forEach(object => {
      object.disableInteractive();
      object.setAlpha(0.45);
    });

    this.codeText.setText(
      `for i in range(${round.start}, ${round.stop}, ${value}):\n` +
      '    activate_platform(i)'
    );

    this.traveller
      .setPosition(45, 207)
      .setVisible(true);

    this.animateVisit(0);
  }

  animateVisit(index) {
    if (index >= this.targetValues.length) {
      this.time.delayedCall(450, () => this.finishRound());
      return;
    }

    const value = this.targetValues[index];

    this.tweens.add({
      targets: this.traveller,
      x: 70 + value * 60,
      duration: 450,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        const { platform } = this.platforms[value];

        platform.setFillStyle(0x72dfc3);

        this.feedback.setText(
          `i = ${value}: activate_platform(${value})`
        );

        this.sequenceText.setText(
          'Visited: ' +
          this.targetValues.slice(0, index + 1).join(' → ')
        );

        this.time.delayedCall(300, () => {
          this.animateVisit(index + 1);
        });
      },
    });
  }

  finishRound() {
    this.clearControls();

    const round = this.rounds[this.roundIndex];
    const last = this.roundIndex === this.rounds.length - 1;

    this.feedback.setColor('#a8ffe3').setText(
      `Bridge powered! Each value increases by ${round.step}.`
    );

    this.controls.push(...this.makeButton(
      400, 416, 270, 34,
      last ? 'Complete Sky Adventure →' : 'Next Bridge →',
      () => {
        if (!this.busy) return;
        this.busy = false;

        if (last) {
          this.showCompletion();
        } else {
          this.roundIndex++;
          this.showRound();
        }
      }
    ));
  }

  showCompletion() {
    if (this.finished) return;
    this.finished = true;

    this.clearControls();

    this.add.rectangle(400, 274, 800, 452, 0x173850, 0.96)
      .setDepth(30)
      .setInteractive();

    this.add.text(400, 170, 'CLOUDSTEP PATHS RESTORED!', {
      fontFamily: 'Courier New',
      fontSize: '25px',
      fontStyle: 'bold',
      color: '#a5f5df',
    }).setOrigin(0.5).setDepth(31);

    this.add.text(
      400, 250,
      'You powered all three floating bridges!\n\n' +
      'Start tells the loop where to begin.\n' +
      'Stop is excluded.\n' +
      'Step tells it how far to jump.',
      {
        fontFamily: 'Courier New',
        fontSize: '15px',
        color: '#ffffff',
        align: 'center',
        lineSpacing: 8,
      }
    ).setOrigin(0.5).setDepth(31);

    this.makeButton(
      280, 365, 190, 44, 'Play Again',
      () => this.scene.restart(),
      32
    );

    this.makeButton(
      520, 365, 190, 44, 'Back to City →',
      () => this.scene.start('MapScene'),
      32
    );
  }
}