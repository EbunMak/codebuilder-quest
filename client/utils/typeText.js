// Types text into a Phaser text object one letter at a time.
// The lines are worked out first, so a word never starts on one line
// and then jumps down to the next one halfway through.
export function typeText(scene, textObj, fullText, onDone) {
  const lines = textObj.getWrappedText(fullText).join('\n');
  let shown = 0;
  let done = false;

  const finish = () => {
    if (done) return;
    done = true;
    timer.remove();
    textObj.setText(lines);
    if (onDone) onDone();
  };

  textObj.setText('');
  const timer = scene.time.addEvent({
    delay: 35,
    repeat: lines.length - 1,
    callback: () => {
      shown++;
      textObj.setText(lines.slice(0, shown));
      if (shown >= lines.length) finish();
    },
  });

  // finish() shows all the text straight away (e.g. when the player presses Next)
  return { finish, stop: () => timer.remove() };
}
