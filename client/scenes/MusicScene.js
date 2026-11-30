export default class MusicScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MusicScene', active: true });
  }

  preload() {
    this.load.audio('redSkies', 'assets/audio/red-skies.mp3');
  }

  create() {
    this.music = this.sound.add('redSkies', {
      loop: true,
      volume: 0.1,
    });

    this.musicButton = this.add.text(
      this.scale.width - 15,
      15,
      'Music: OFF',
      {
        fontSize: '16px',
        fontFamily: 'Courier New',
        color: '#ffffff',
        backgroundColor: '#1a1a2e',
        padding: { x: 10, y: 8 },
      }
    )
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setInteractive({ useHandCursor: true });

    this.musicButton.on('pointerdown', () => {
      if (this.music.isPlaying) {
        this.music.pause();
      } else if (this.music.isPaused) {
        this.music.resume();
      } else {
        this.music.play();
      }

      this.musicButton.setText(
        this.music.isPlaying ? 'Music: ON' : 'Music: OFF'
      );
    });

    // Prevent button clicks from reaching the gameplay scene underneath.
    this.input.setTopOnly(true);
  }

  update() {
    // Keep the control above newly opened game scenes.
    this.scene.bringToTop();
  }
}