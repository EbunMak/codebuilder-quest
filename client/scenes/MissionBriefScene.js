import { onKeys } from '../utils/keys.js';
import { typeText } from '../utils/typeText.js';

export default class MissionBriefScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MissionBriefScene' });
  }

  create() {
    this.pageIndex = 0;

    const pages = [
      // PAGE 0
      "Attention Codebuilder! King Glitchy and his \n" +
      "Malware Minions have invaded the Code Caverns — \n" +
      "the underground heart of Codebuilder-verse where \n" +
      "all its core systems live! They are planting \n" +
      "B.U.G.s in the data streams and corrupting \n" +
      "everything. Only YOU can stop them!",

      // PAGE 1
      "Your mission:\n\n" +
      "Navigate the Code Caverns, solve coding puzzles,\n" +
      "and shut down the B.U.G. generators before\n" +
      "they corrupt the entire system!",

      // PAGE 2
      "Tips for success:\n\n" +
      "• Read each puzzle carefully before coding\n" +
      "• Work with your team — two brains beat one!\n" +
      "• Every puzzle has a hint if you get stuck",

      // PAGE 3
      "Are you ready? Descend into the Code Caverns, \n" +
      "fix the glitches, defeat the Malware Minions \n" +
      "and save Codebuilder-verse! Remember — \n" +
      "work together and think before you code!",
    ];

    // -------------------------------------------------------------------------
    // Background
    // -------------------------------------------------------------------------
    this.add.rectangle(400, 250, 800, 500, 0x0a0a1a).setOrigin(0.5);

    // -------------------------------------------------------------------------
    // Header
    // -------------------------------------------------------------------------
    const headerBg = this.add.graphics();
    headerBg.fillStyle(0x0d1a2e, 1);
    headerBg.fillRect(0, 0, 800, 70);
    headerBg.lineStyle(1, 0x4a90d9, 0.5);
    headerBg.lineBetween(0, 70, 800, 70);

    this.add.text(400, 35, 'Mission Brief', {
      fontSize: '22px',
      color: '#4a90d9',
      fontFamily: 'Courier New',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    // -------------------------------------------------------------------------
    // Page content card
    // -------------------------------------------------------------------------
    const cardBg = this.add.graphics();
    cardBg.fillStyle(0x0f1f3a, 1);
    cardBg.fillRoundedRect(80, 90, 640, 270, 12);
    cardBg.lineStyle(1, 0x4a90d9, 0.3);
    cardBg.strokeRoundedRect(80, 90, 640, 270, 12);

    // fixed width so each line stays centred in place while it types
    this.pageText = this.add.text(400, 225, '', {
      fontSize: '13px',
      color: '#e0e0e0',
      fontFamily: 'Courier New',
      align: 'center',
      fixedWidth: 580,
      wordWrap: { width: 580 },
      lineSpacing: 6,
    }).setOrigin(0.5, 0);
    this.isTyping = false;

    // -------------------------------------------------------------------------
    // Page dots
    // -------------------------------------------------------------------------
    this.dots = [];
    for (let i = 0; i < pages.length; i++) {
      const dot = this.add.graphics();
      dot.fillStyle(i === 0 ? 0x4a90d9 : 0x333355, 1);
      dot.fillCircle(370 + i * 20, 378, 5);
      this.dots.push(dot);
    }

    // -------------------------------------------------------------------------
    // Buttons
    // -------------------------------------------------------------------------
    const BLUE = { normal: 0x1a2a4a, hover: 0x2d5a8e, press: 0x0f1f3a, text: '#4a90d9' };
    const ORANGE = { normal: 0xf5a623, hover: 0xffd700, press: 0xd4891a, text: '#1a1a2e' };

    const addButton = (x, y, w, h, label, colors, onClick) => {
      const bg = this.add.graphics();
      const text = this.add.text(x + w / 2, y + h / 2, label, {
        fontSize: '12px',
        color: colors.text,
        fontFamily: 'Courier New',
      }).setOrigin(0.5);

      const draw = (fill) => {
        bg.clear();
        bg.fillStyle(fill, 1);
        bg.fillRoundedRect(x, y, w, h, 7);
        if (colors === BLUE) {
          const isNormal = fill === BLUE.normal;
          bg.lineStyle(1, isNormal ? 0x4a90d9 : 0xf5a623, 1);
          bg.strokeRoundedRect(x, y, w, h, 7);
          text.setColor(isNormal ? BLUE.text : '#ffffff');
        }
      };
      draw(colors.normal);

      const zone = this.add.zone(x + w / 2, y + h / 2, w, h)
        .setInteractive({ useHandCursor: true });

      zone.on('pointerover', () => draw(colors.hover));
      zone.on('pointerout', () => draw(colors.normal));
      zone.on('pointerdown', () => {
        draw(colors.press);
        onClick();
      });
      zone.on('pointerup', () => draw(colors.hover));

      // highlights the button for a moment, used for keyboard presses
      const flash = () => {
        draw(colors.hover);
        this.time.delayedCall(200, () => draw(colors.normal));
      };

      return { bg, text, zone, flash, reset: () => draw(colors.normal) };
    };

    // hides a button and stops it being clickable
    const showButton = (btn, show) => {
      btn.bg.setVisible(show);
      btn.text.setVisible(show);
      btn.zone.input.enabled = show;
      if (!show) btn.reset();
    };

    const goPrev = () => {
      if (this.pageIndex > 0) updatePage(this.pageIndex - 1);
    };
    // first press shows the rest of the text, the next press moves on
    const goNext = () => {
      if (this.isTyping) this.typing.finish();
      else if (this.pageIndex < pages.length - 1) updatePage(this.pageIndex + 1);
    };
    const beginMission = () => {
      this.scene.start('CavernsScene', {
        roomCode: this.scene.settings.data?.roomCode,
        soloMode: this.scene.settings.data?.soloMode,
        playerCount: this.scene.settings.data?.playerCount,
        yourRole: this.scene.settings.data?.yourRole,
      });
    };
    const goBack = () => this.scene.start('TechHubScene');

    const prevBtn = addButton(80, 400, 100, 34, '← Prev', BLUE, goPrev);
    const nextBtn = addButton(620, 400, 100, 34, 'Next →', BLUE, goNext);

    // goes where Next is on the last page
    const beginBtn = addButton(560, 400, 160, 34, '▶ Begin Mission!', ORANGE, beginMission);
    beginBtn.text.setFontSize(13).setFontStyle('bold');

    const backBtn = addButton(10, 450, 100, 32, '← Back', BLUE, goBack);

    // keyboard: arrows to change page, enter/space to continue, esc to go back
    const goForward = () => {
      if (this.isTyping) {
        this.typing.finish();
      } else if (this.pageIndex === pages.length - 1) {
        beginBtn.flash();
        this.time.delayedCall(200, beginMission);
      } else {
        nextBtn.flash();
        goNext();
      }
    };
    onKeys(this, {
      ArrowLeft: () => { prevBtn.flash(); goPrev(); },
      ArrowRight: () => { nextBtn.flash(); goNext(); },
      Enter: goForward,
      Space: goForward,
      Escape: () => { backBtn.flash(); this.time.delayedCall(200, goBack); },
    });

    const updatePage = (index) => {
      this.pageIndex = index;

      // measure the full page first so the text block stays centred in the card
      this.typing?.stop();
      this.pageText.setText(pages[index]);
      this.pageText.y = 225 - this.pageText.height / 2;
      this.isTyping = true;
      this.typing = typeText(this, this.pageText, pages[index], () => {
        this.isTyping = false;
      });

      this.dots.forEach((d, i) => {
        d.clear();
        d.fillStyle(i === index ? 0x4a90d9 : 0x333355, 1);
        d.fillCircle(370 + i * 20, 378, 5);
      });

      const isLast = index === pages.length - 1;
      showButton(prevBtn, index > 0);
      showButton(nextBtn, !isLast);
      showButton(beginBtn, isLast);
    };

    // Initialise nav state
    updatePage(0);
  }
}
