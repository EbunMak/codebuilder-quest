export default class EgyptScene extends Phaser.Scene {
  constructor() {
    super({ key: 'EgyptScene' });
  }

  preload() {
    this.load.image('egypt_oasis', 'assets/world/egypt-oasis.png');
  }

  create() {
    this.solving = false;
    this.completed = false;
    this.completionShown = false;
    this.stones = [];
    this.answerObjects = [];

    this.add.image(400, 250, 'egypt_oasis')
      .setDisplaySize(800, 500);

    // Header leaves room for the music button.
    this.add.rectangle(400, 24, 800, 48, 0x162c3a, 0.94);

    this.add.text(410, 24, 'EGYPT • THE SUN GATE', {
      fontFamily: 'Courier New',
      fontSize: '17px',
      fontStyle: 'bold',
      color: '#ffe29a',
    }).setOrigin(0.5);

    this.makeButton(747, 24, 76, 30, 'Exit', () => {
      this.scene.start('MapScene');
    });

    // Small objective banner.
    this.add.rectangle(400, 150, 390, 35, 0xfff2cd, 0.94)
      .setStrokeStyle(1, 0xb98036);

    this.add.text(400, 150, 'Light five sun stones to unlock the gate', {
      fontFamily: 'Courier New',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#573617',
    }).setOrigin(0.5);

    // Stones stand directly in the environment.
    for (let index = 0; index < 5; index++) {
      const x = 145 + index * 95;
      const y = 238;

      this.add.ellipse(x, y + 27, 66, 17, 0x754c23, 0.22);

      const glow = this.add.circle(x, y, 35, 0xffe18a, 0);
      const stone = this.add.rectangle(x, y, 46, 56, 0xcfa261)
        .setStrokeStyle(3, 0x8d612f);

      const number = this.add.text(x, y, String(index), {
        fontFamily: 'Courier New',
        fontSize: '23px',
        fontStyle: 'bold',
        color: '#604321',
      }).setOrigin(0.5);

      this.stones.push({ glow, stone, number });
    }

    // Separate gate built from sandstone blocks.
    this.add.ellipse(665, 270, 110, 19, 0x754c23, 0.22);

    this.gateOpening = this.add.rectangle(
      665, 230, 58, 78, 0x4c4339
    );

    this.add.rectangle(624, 230, 24, 88, 0xd9aa62)
      .setStrokeStyle(2, 0x98622c);

    this.add.rectangle(706, 230, 24, 88, 0xd9aa62)
      .setStrokeStyle(2, 0x98622c);

    this.add.rectangle(665, 181, 112, 25, 0xe8bc78)
      .setStrokeStyle(2, 0x98622c);

    this.add.circle(665, 181, 8, 0xf7d774)
      .setStrokeStyle(2, 0xa6712e);

    this.gateLabel = this.add.text(665, 230, 'LOCKED', {
      fontFamily: 'Courier New',
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    this.counter = this.add.text(335, 287, 'SUN STONES  0 / 5', {
      fontFamily: 'Courier New',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#573617',
      backgroundColor: '#fff2cd',
      padding: { x: 10, y: 5 },
    }).setOrigin(0.5);

    // Compact panel keeps most of the scenery visible.
    this.add.rectangle(400, 395, 710, 154, 0x162c3a, 0.96)
      .setStrokeStyle(2, 0xd9aa62);

    this.add.text(65, 334, 'POWER THE GATE', {
      fontFamily: 'Courier New',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#ffe29a',
    });

    this.add.text(
      65, 355,
      'One repetition lights one stone.\nChoose how many times to repeat.',
      {
        fontFamily: 'Courier New',
        fontSize: '12px',
        color: '#ffffff',
        lineSpacing: 5,
      }
    );

    this.codeText = this.add.text(
      430, 335,
      'for i in range(???):\n    light_stone(i)',
      {
        fontFamily: 'Courier New',
        fontSize: '17px',
        color: '#ffe29a',
        lineSpacing: 5,
      }
    );

    [4, 5, 6].forEach((value, index) => {
      const objects = this.makeButton(
        290 + index * 110,
        416,
        82,
        34,
        String(value),
        () => this.checkAnswer(value)
      );

      this.answerObjects.push(...objects);
    });

    this.feedback = this.add.text(
      400, 452, 'No timer. Take your time!',
      {
        fontFamily: 'Courier New',
        fontSize: '11px',
        color: '#ffffff',
        align: 'center',
        wordWrap: { width: 660 },
      }
    ).setOrigin(0.5);
  }

  makeButton(x, y, width, height, label, callback, depth = 10) {
    const bg = this.add.rectangle(
      x, y, width, height, 0xf5bd58
    ).setDepth(depth).setStrokeStyle(1, 0xb98036);

    const text = this.add.text(x, y, label, {
      fontFamily: 'Courier New',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#162c3a',
    }).setOrigin(0.5).setDepth(depth + 1);

    const zone = this.add.zone(x, y, width, height)
      .setDepth(depth + 2)
      .setInteractive({ useHandCursor: true });

    zone.on('pointerover', () => bg.setFillStyle(0xffdf90));
    zone.on('pointerout', () => bg.setFillStyle(0xf5bd58));
    zone.on('pointerdown', callback);

    return [bg, text, zone];
  }

  checkAnswer(value) {
    if (this.solving || this.completed) return;

    if (value !== 5) {
      this.feedback.setColor('#ffd19b').setText(
        value < 5
          ? 'Four repetitions leave one stone unlit. Try again!'
          : 'Six repetitions are too many for five stones. Try again!'
      );
      return;
    }

    this.solving = true;

    this.answerObjects.forEach(object => {
      object.disableInteractive();
      object.setAlpha(0.45);
    });

    this.codeText.setText('for i in range(5):\n    light_stone(i)');

    let index = 0;

    this.time.addEvent({
      delay: 650,
      repeat: 4,
      callback: () => {
        const current = this.stones[index];

        current.glow.setAlpha(0.4);
        current.stone.setFillStyle(0xffd15a);
        current.number.setColor('#573617');

        this.tweens.add({
          targets: current.stone,
          scaleX: 1.12,
          scaleY: 1.12,
          duration: 180,
          yoyo: true,
        });

        this.feedback.setColor('#ffffff').setText(
          `i = ${index}: stone ${index} lights up`
        );

        index++;
        this.counter.setText(`SUN STONES  ${index} / 5`);

        if (index === 5) {
          this.time.delayedCall(700, () => this.unlockGate());
        }
      },
    });
  }

  unlockGate() {
    this.completed = true;
    this.solving = false;

    this.gateOpening.setFillStyle(0x28a99b);
    this.gateLabel.setText('OPEN');

    this.answerObjects.forEach(object => object.destroy());
    this.answerObjects = [];

    this.feedback.setColor('#a8ffe3').setText(
      '0, 1, 2, 3, 4 — five repetitions. The gate is restored!'
    );

    this.makeButton(
      400, 416, 250, 34,
      'Enter the Sun Gate →',
        () => this.scene.start('EgyptTempleScene'),
    );
  }

  showCompletion() {
    if (this.completionShown) return;
    this.completionShown = true;

    this.add.rectangle(400, 274, 800, 452, 0x102b36, 0.96)
      .setDepth(30)
      .setInteractive();

    this.add.text(400, 175, 'SUN GATE RESTORED!', {
      fontFamily: 'Courier New',
      fontSize: '27px',
      fontStyle: 'bold',
      color: '#ffe29a',
    }).setOrigin(0.5).setDepth(31);

    this.add.text(
      400, 255,
      'You powered five stones with one loop.\n\n' +
      'range(5) produces 0, 1, 2, 3, 4.\n' +
      'The stop value, 5, is not included.',
      {
        fontFamily: 'Courier New',
        fontSize: '16px',
        color: '#ffffff',
        align: 'center',
        lineSpacing: 8,
      }
    ).setOrigin(0.5).setDepth(31);

    this.makeButton(
      400, 360, 220, 44,
      'Back to City →',
      () => this.scene.start('MapScene'),
      32
    );
  }
}