export default class AssessmentScene extends Phaser.Scene {
  constructor() {
    super({ key: 'AssessmentScene' });
  }

  init(data) {
    this.missionData = { ...data };
  }

  create() {
    this.questionIndex = 0;
    this.scores = { 1: 0, 2: 0, 3: 0 };
    this.answers = [];
    this.content = this.add.container(0, 0);

    this.questions = [
      {
        level: 1,
        prompt: 'How many times will this loop run?',
        code: 'for i in range(4):\n    collect_crystal()',
        options: ['3 times', '4 times', '5 times'],
        correct: 1,
      },
      {
        level: 1,
        prompt: 'Which numbers does this loop produce?',
        code: 'for i in range(3):\n    print(i)',
        options: ['1, 2, 3', '0, 1, 2, 3', '0, 1, 2'],
        correct: 2,
      },
      {
        level: 2,
        prompt: 'Which numbers does this loop produce?',
        code: 'for i in range(2, 5):\n    print(i)',
        options: ['2, 3, 4', '2, 3, 4, 5', '0, 1, 2, 3, 4'],
        correct: 0,
      },
      {
        level: 2,
        prompt: 'How many crystals will be collected?',
        code: 'for i in range(3, 7):\n    collect_crystal()',
        options: ['3 crystals', '5 crystals', '4 crystals'],
        correct: 2,
      },
      {
        level: 3,
        prompt: 'Which numbers does this loop produce?',
        code: 'for i in range(1, 8, 2):\n    print(i)',
        options: ['1, 3, 5, 7', '1, 2, 3, 4, 5, 6, 7', '2, 4, 6, 8'],
        correct: 0,
      },
      {
        level: 3,
        prompt: 'How many times will this loop run?',
        code: 'for i in range(0, 9, 3):\n    fire_cannonball()',
        options: ['4 times', '3 times', '9 times'],
        correct: 1,
      },
    ];

    this.showQuestion();
  }

  addText(x, y, text, size = 16, color = '#ffffff') {
    const label = this.add.text(x, y, text, {
      fontFamily: 'Courier New',
      fontSize: `${size}px`,
      color,
      align: 'center',
      wordWrap: { width: 680 },
    }).setOrigin(0.5);

    this.content.add(label);
    return label;
  }

  addButton(y, text, callback) {
    const button = this.add.text(400, y, text, {
      fontFamily: 'Courier New',
      fontSize: '15px',
      color: '#ffffff',
      backgroundColor: '#213957',
      padding: { x: 18, y: 10 },
      align: 'center',
    })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    button.on('pointerover', () => button.setBackgroundColor('#34567c'));
    button.on('pointerout', () => button.setBackgroundColor('#213957'));
    button.on('pointerdown', callback);

    this.content.add(button);
  }

  clearContent() {
    this.content.removeAll(true);
    this.cameras.main.setBackgroundColor('#0a0a1a');
  }

  showQuestion() {
    this.clearContent();
    this.answerLocked = false;

    const question = this.questions[this.questionIndex];

    this.addText(400, 40, 'Check Your Skills', 23, '#4a90d9');
    this.addText(
      400, 82,
      `Question ${this.questionIndex + 1} of ${this.questions.length}`,
      13, '#aaaaaa'
    );
    this.addText(
      400, 113,
      'No timer or lost lives. Just show what you already know!',
      12, '#aaaaaa'
    );
    this.addText(400, 160, question.prompt, 16);
    this.addText(400, 220, question.code, 18, '#f5a623');

    question.options.forEach((option, index) => {
      this.addButton(295 + index * 49, option, () => {
        this.submitAnswer(index);
      });
    });

    this.addButton(460, "I'm not sure yet", () => {
      this.submitAnswer(null);
    });
  }

  submitAnswer(choice) {
    if (this.answerLocked) return;
    this.answerLocked = true;

    const question = this.questions[this.questionIndex];
    const correct = choice === question.correct;

    this.answers.push({
      question: this.questionIndex + 1,
      topic: question.level,
      choice,
      correct,
    });

    if (correct) this.scores[question.level]++;

    this.questionIndex++;

    if (this.questionIndex < this.questions.length) {
      this.showQuestion();
    } else {
      this.showResults();
    }
  }

  showResults() {
    this.clearContent();

    // Advance only when earlier topics were answered confidently.
    let recommendedLevel = 1;
    if (this.scores[1] === 2) {
      recommendedLevel = this.scores[2] === 2 ? 3 : 2;
    }

    this.addText(400, 45, 'Your Starting Point', 23, '#4a90d9');
    this.addText(
      400, 95,
      'This quick check helps you choose what to practise.',
      13, '#aaaaaa'
    );

    const topics = [
      'range(n)',
      'range(start, stop)',
      'range(start, stop, step)',
    ];

    topics.forEach((topic, index) => {
      const score = this.scores[index + 1];
      const message = score === 2
        ? 'Ready to build on'
        : 'Suggested practice';

      this.addText(
        400, 155 + index * 48,
        `${topic}: ${score}/2 — ${message}`,
        15,
        score === 2 ? '#00ff88' : '#f5a623'
      );
    });

    this.addText(
      400, 315,
      `Suggested starting level: ${recommendedLevel}`,
      18, '#00ff88'
    );

    this.addButton(375, `Start Level ${recommendedLevel}`, () => {
      this.beginMission(recommendedLevel);
    });

    if (recommendedLevel > 1) {
      this.addButton(430, 'Practise from Level 1 instead', () => {
        this.beginMission(1);
      });
    }
  }

  beginMission(startLevel) {
    this.scene.start('CavernsScene', {
      ...this.missionData,
      startLevel,
      assessment: {
        scores: { ...this.scores },
        answers: [...this.answers],
      },
    });
  }
}