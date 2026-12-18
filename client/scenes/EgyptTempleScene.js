export default class EgyptTempleScene extends Phaser.Scene {
  constructor() {
    super({ key: 'EgyptTempleScene' });
  }

  preload() {
    this.load.image(
      'egypt_courtyard',
      'assets/world/egypt-courtyard.png'
    );
  }

  create() {
    this.roundIndex = 0;
    this.busy = false;
    this.finished = false;
    this.tiles = [];
    this.controls = [];

    this.rounds = [
      { start: 2, stop: 6, options: [5, 6, 7] },
      { start: 1, stop: 5, options: [4, 5, 6] },
      { start: 3, stop: 8, options: [7, 8, 9] },
    ];

    this.cameras.main.setBackgroundColor('#e8bc78');

    if (this.textures.exists('egypt_courtyard')) {
      this.add.image(400, 250, 'egypt_courtyard')
        .setDisplaySize(800, 500);
    }

    // Header.
    this.add.rectangle(
      400, 24, 800, 48, 0x162c3a, 0.94
    );

    this.add.text(410, 24, 'EGYPT • PYRAMID COURTYARD', {
      fontFamily: 'Courier New',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#ffe29a',
    }).setOrigin(0.5);

    this.makeButton(
      747, 24, 76, 30, 'Exit',
      () => this.scene.start('MapScene')
    );

    // Objective banner.
    this.add.rectangle(
      400, 151, 590, 40, 0xfff2cd, 0.94
    ).setStrokeStyle(1, 0xb98036);

    this.objective = this.add.text(400, 151, '', {
      fontFamily: 'Courier New',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#573617',
    }).setOrigin(0.5);

    // Numbered path.
    for (let value = 0; value <= 8; value++) {
      const x = 120 + value * 70;

      this.add.ellipse(
        x, 263, 58, 13, 0x754c23, 0.2
      );

      const tile = this.add.rectangle(
        x, 235, 52, 51, 0xd2ae78
      ).setStrokeStyle(2, 0x8d612f);

      const label = this.add.text(
        x, 235, String(value),
        {
          fontFamily: 'Courier New',
          fontSize: '22px',
          fontStyle: 'bold',
          color: '#573617',
        }
      ).setOrigin(0.5);

      this.tiles.push({ tile, label });
    }

    this.legend = this.add.text(400, 286, '', {
      fontFamily: 'Courier New',
      fontSize: '12px',
      color: '#573617',
      backgroundColor: '#fff2cd',
      padding: { x: 10, y: 5 },
    }).setOrigin(0.5);

    // Puzzle panel.
    this.add.rectangle(
      400, 395, 710, 154, 0x162c3a, 0.96
    ).setStrokeStyle(2, 0xd9aa62);

    this.progress = this.add.text(65, 334, '', {
      fontFamily: 'Courier New',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#ffe29a',
    });

    this.add.text(
      65, 359,
      'Start is included.\nStop is NOT included.',
      {
        fontFamily: 'Courier New',
        fontSize: '13px',
        color: '#ffffff',
        lineSpacing: 5,
      }
    );

    this.codeText = this.add.text(425, 335, '', {
      fontFamily: 'Courier New',
      fontSize: '17px',
      color: '#ffe29a',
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
      x, y, width, height, 0xf5bd58
    )
      .setDepth(depth)
      .setStrokeStyle(1, 0xb98036);

    const text = this.add.text(x, y, label, {
      fontFamily: 'Courier New',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#162c3a',
    })
      .setOrigin(0.5)
      .setDepth(depth + 1);

    const zone = this.add.zone(x, y, width, height)
      .setDepth(depth + 2)
      .setInteractive({ useHandCursor: true });

    zone.on('pointerover', () => {
      bg.setFillStyle(0xffdf90);
    });

    zone.on('pointerout', () => {
      bg.setFillStyle(0xf5bd58);
    });

    zone.on('pointerdown', callback);

    return [bg, text, zone];
  }

  clearControls() {
    this.controls.forEach(object => object.destroy());
    this.controls = [];
  }

  showRound() {
    this.clearControls();
    this.busy = false;

    const round = this.rounds[this.roundIndex];

    this.tiles.forEach(({ tile, label }, value) => {
      tile.setFillStyle(0xd2ae78);
      tile.setStrokeStyle(
        value === round.start ? 4 : 2,
        value === round.start ? 0x168e87 : 0x8d612f
      );
      label.setColor('#573617');
    });

    this.objective.setText(
      `Activate tiles ${round.start} through ${round.stop - 1}.`
    );

    this.legend.setText(
      `START: ${round.start} • LAST TILE: ${round.stop - 1}`
    );

    this.progress.setText(
      `PATH CHALLENGE ${this.roundIndex + 1} / ${this.rounds.length}`
    );

    this.codeText.setText(
      `for i in range(${round.start}, ???):\n    activate_tile(i)`
    );

    this.feedback.setColor('#ffffff').setText(
      'Choose the stop value. Stop comes after the last tile.'
    );

    round.options.forEach((value, index) => {
      this.controls.push(...this.makeButton(
        290 + index * 110,
        416,
        82,
        34,
        String(value),
        () => this.checkStop(value)
      ));
    });
  }

  checkStop(value) {
    if (this.busy || this.finished) return;

    const round = this.rounds[this.roundIndex];

    if (value !== round.stop) {
      this.feedback.setColor('#ffd19b').setText(
        value < round.stop
          ? `Too early! Tile ${round.stop - 1} must be included.`
          : `Too far! Stop immediately after tile ${round.stop - 1}.`
      );
      return;
    }

    this.busy = true;

    this.controls.forEach(object => {
      object.disableInteractive();
      object.setAlpha(0.45);
    });

    this.codeText.setText(
      `for i in range(${round.start}, ${round.stop}):\n    activate_tile(i)`
    );

    let current = round.start;

    this.time.addEvent({
      delay: 600,
      repeat: round.stop - round.start - 1,
      callback: () => {
        const { tile } = this.tiles[current];

        tile.setFillStyle(0x72dfc3);

        this.tweens.add({
          targets: tile,
          scaleX: 1.12,
          scaleY: 1.12,
          duration: 180,
          yoyo: true,
        });

        this.feedback.setColor('#ffffff').setText(
          `i = ${current}: activate_tile(${current})`
        );

        current++;

        if (current === round.stop) {
          this.time.delayedCall(650, () => {
            this.finishRound();
          });
        }
      },
    });
  }

  finishRound() {
    const round = this.rounds[this.roundIndex];
    const values = [];

    for (let i = round.start; i < round.stop; i++) {
      values.push(i);
    }

    this.clearControls();

    this.feedback.setColor('#a8ffe3').setText(
      `${values.join(', ')} — ${round.stop} is excluded!`
    );

    const lastRound =
      this.roundIndex === this.rounds.length - 1;

    this.controls.push(...this.makeButton(
      400,
      416,
      270,
      34,
      lastRound ? 'Complete Courtyard →' : 'Next Path →',
      () => {
        if (!this.busy) return;

        this.busy = false;

        if (lastRound) {
          this.showCourtyardComplete();
        } else {
          this.roundIndex++;
          this.showRound();
        }
      }
    ));
  }

  showCourtyardComplete() {
    if (this.finished) return;

    this.finished = true;
    this.clearControls();

    this.add.rectangle(
      400, 274, 800, 452, 0x102b36, 0.96
    )
      .setDepth(30)
      .setInteractive();

    this.add.text(
      400, 175,
      'COURTYARD RESTORED!',
      {
        fontFamily: 'Courier New',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#ffe29a',
      }
    ).setOrigin(0.5).setDepth(31);

    this.add.text(
      400, 255,
      'You activated all three paths!\n\n' +
      'range(start, stop) includes start,\n' +
      'then counts up to stop - 1.',
      {
        fontFamily: 'Courier New',
        fontSize: '16px',
        color: '#ffffff',
        align: 'center',
        lineSpacing: 8,
      }
    ).setOrigin(0.5).setDepth(31);

    this.makeButton(
      400,
      360,
      220,
      44,
      'Back to City →',
      () => this.scene.start('MapScene'),
      32
    );
  }
}