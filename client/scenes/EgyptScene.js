export default class EgyptScene extends Phaser.Scene {
  constructor() {
    super({ key: 'EgyptScene' });
  }

  preload() {
    this.load.image(
      'egypt_oasis',
      'assets/world/egypt-oasis.png'
    );
  }

  create() {
    this.solving = false;
    this.completed = false;
    this.completionShown = false;
    this.attempts = 0;
    this.stones = [];
    this.answerButtons = [];

    this.add.image(400, 250, 'egypt_oasis')
      .setDisplaySize(800, 500);

    // Header leaves space for the persistent music control.
    this.add.rectangle(
      400, 24, 800, 48, 0x162c3a, 0.95
    );

    this.add.text(
      400, 24,
      'Egypt Adventure: The Sun Gate',
      {
        fontFamily: 'Courier New',
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#ffe29a',
      }
    ).setOrigin(0.5);

    this.add.text(748, 24, 'Exit', {
      fontFamily: 'Courier New',
      fontSize: '14px',
      color: '#ffffff',
      backgroundColor: '#294959',
      padding: { x: 10, y: 7 },
    })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        this.scene.start('MapScene');
      });

    // Sun stones and gate.
    this.add.rectangle(
      400, 176, 620, 150, 0xfff4cf, 0.94
    ).setStrokeStyle(2, 0xa76724);

    this.add.text(
      400, 122,
      'Restore the five sun stones',
      {
        fontFamily: 'Courier New',
        fontSize: '19px',
        fontStyle: 'bold',
        color: '#573617',
      }
    ).setOrigin(0.5);

    for (let index = 0; index < 5; index++) {
      const x = 170 + index * 90;

      const stone = this.add.rectangle(
        x, 180, 58, 58, 0xb29366
      ).setStrokeStyle(3, 0x78552c);

      const number = this.add.text(
        x, 180, String(index),
        {
          fontFamily: 'Courier New',
          fontSize: '23px',
          fontStyle: 'bold',
          color: '#ffffff',
        }
      ).setOrigin(0.5);

      this.stones.push({ stone, number });
    }

    this.gate = this.add.rectangle(
      650, 180, 54, 74, 0x67513c
    ).setStrokeStyle(4, 0xbb843d);

    this.gateLabel = this.add.text(
      650, 180, 'LOCKED',
      {
        fontFamily: 'Courier New',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#ffffff',
      }
    ).setOrigin(0.5);

    this.counter = this.add.text(
      400, 230,
      'Stones powered: 0 / 5',
      {
        fontFamily: 'Courier New',
        fontSize: '13px',
        color: '#573617',
      }
    ).setOrigin(0.5);

    // Puzzle panel.
    this.add.rectangle(
      400, 360, 650, 190, 0x162c3a, 0.97
    ).setStrokeStyle(2, 0xe5b45c);

    this.add.text(
      400, 290,
      'Each repetition lights one stone. Choose the missing value.',
      {
        fontFamily: 'Courier New',
        fontSize: '13px',
        color: '#ffffff',
        align: 'center',
        wordWrap: { width: 600 },
      }
    ).setOrigin(0.5);

    this.codeText = this.add.text(
      400, 335,
      'for i in range(???):\n    light_stone(i)',
      {
        fontFamily: 'Courier New',
        fontSize: '19px',
        color: '#ffe29a',
        lineSpacing: 6,
      }
    ).setOrigin(0.5);

    this.answerButtons = [4, 5, 6].map((value, index) => {
      const button = this.add.text(
        300 + index * 100,
        394,
        String(value),
        {
          fontFamily: 'Courier New',
          fontSize: '21px',
          fontStyle: 'bold',
          color: '#162c3a',
          backgroundColor: '#f5bd58',
          padding: { x: 24, y: 8 },
        }
      )
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });

      button.on('pointerdown', () => {
        this.checkAnswer(value);
      });

      return button;
    });

    this.feedback = this.add.text(
      400, 438,
      'No timer. Take your time!',
      {
        fontFamily: 'Courier New',
        fontSize: '12px',
        color: '#ffffff',
        align: 'center',
        wordWrap: { width: 600 },
      }
    ).setOrigin(0.5);
  }

  checkAnswer(value) {
    if (this.solving || this.completed) return;

    this.attempts++;

    if (value !== 5) {
      this.feedback
        .setColor('#ffd19b')
        .setText(
          value < 5
            ? 'Four repetitions leave one stone unlit. Try again!'
            : 'There are only five stones. Six is one repetition too many.'
        );

      return;
    }

    this.solving = true;

    this.answerButtons.forEach(button => {
      button.disableInteractive();
      button.setAlpha(0.5);
    });

    this.codeText.setText(
      'for i in range(5):\n    light_stone(i)'
    );

    let index = 0;

    this.time.addEvent({
      delay: 650,
      repeat: 4,
      callback: () => {
        const current = this.stones[index];

        current.stone.setFillStyle(0xffd15a);
        current.number.setColor('#573617');

        this.tweens.add({
          targets: current.stone,
          scaleX: 1.15,
          scaleY: 1.15,
          duration: 180,
          yoyo: true,
        });

        this.feedback
          .setColor('#ffffff')
          .setText(`i = ${index}: light_stone(${index})`);

        index++;

        this.counter.setText(
          `Stones powered: ${index} / 5`
        );

        if (index === 5) {
          this.time.delayedCall(700, () => {
            this.unlockGate();
          });
        }
      },
    });
  }

  unlockGate() {
    this.completed = true;
    this.solving = false;
    this.completionShown = false;

    this.gate.setFillStyle(0x28a99b);
    this.gateLabel.setText('OPEN');

    this.feedback
      .setColor('#a8ffe3')
      .setText(
        'range(5) produces 0, 1, 2, 3, 4: five repetitions!'
      );

    this.answerButtons.forEach(button => {
      button.destroy();
    });

    this.answerButtons = [];

    const buttonBg = this.add.rectangle(
      400, 394, 270, 44, 0x72dfc3
    ).setDepth(10);

    this.add.text(
      400, 394,
      'Complete Sun Gate →',
      {
        fontFamily: 'Courier New',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#162c3a',
      }
    )
      .setOrigin(0.5)
      .setDepth(11);

    const clickArea = this.add.zone(
      400, 394, 270, 44
    )
      .setDepth(12)
      .setInteractive({ useHandCursor: true });

    clickArea.on('pointerover', () => {
      buttonBg.setFillStyle(0xa8ffe3);
    });

    clickArea.on('pointerout', () => {
      buttonBg.setFillStyle(0x72dfc3);
    });

    clickArea.once('pointerdown', () => {
      clickArea.disableInteractive();
      this.showCompletion();
    });
  }

  showCompletion() {
    if (this.completionShown) return;

    this.completionShown = true;

    // Block clicks from reaching the puzzle underneath.
    this.add.rectangle(
      400, 275, 800, 450, 0x102b36, 0.97
    )
      .setDepth(20)
      .setInteractive();

    this.add.text(
      400, 170,
      'SUN GATE RESTORED!',
      {
        fontFamily: 'Courier New',
        fontSize: '27px',
        fontStyle: 'bold',
        color: '#ffe29a',
      }
    )
      .setOrigin(0.5)
      .setDepth(21);

    this.add.text(
      400, 250,
      'You used a loop to power five stones.\n\n' +
      'range(n) repeats an action n times,\n' +
      'with values starting at 0 and ending at n - 1.',
      {
        fontFamily: 'Courier New',
        fontSize: '16px',
        color: '#ffffff',
        align: 'center',
        lineSpacing: 8,
      }
    )
      .setOrigin(0.5)
      .setDepth(21);

    this.add.rectangle(
      400, 355, 220, 46, 0xf5bd58
    ).setDepth(21);

    this.add.text(
      400, 355,
      'Back to City →',
      {
        fontFamily: 'Courier New',
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#162c3a',
      }
    )
      .setOrigin(0.5)
      .setDepth(22);

    const backZone = this.add.zone(
      400, 355, 220, 46
    )
      .setDepth(23)
      .setInteractive({ useHandCursor: true });

    backZone.once('pointerdown', () => {
      this.scene.start('MapScene');
    });
  }
}