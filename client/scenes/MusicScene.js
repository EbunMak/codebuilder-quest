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
      15,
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
      .setOrigin(0, 0)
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

    this.input.setTopOnly(true);
  }

  update() {
    this.scene.bringToTop();

    const inCaverns = this.scene.isActive('CavernsScene');

    if (inCaverns) {
      const caverns = this.scene.get('CavernsScene');

      const readingOrSolving =
        caverns.isPuzzleOpen || !caverns.gameActive;

      this.music.setVolume(readingOrSolving ? 0.025 : 0.1);

      this.musicButton
        .setOrigin(0, 1)
        .setPosition(10, this.scale.height - 10);
    } else {
      const reading = this.scene.isActive('AssessmentScene') ||
      this.scene.isActive('MissionBriefScene');

      this.music.setVolume(reading ? 0.025 : 0.1);

      this.musicButton
        .setOrigin(0, 0)
        .setPosition(15, 15);
    }
  }
}