// Runs a function when a key is pressed, only while the scene is open.
// e.g. onKeys(this, { Enter: startGame, Escape: goBack, 1: pickFirst })
export function onKeys(scene, handlers) {
  const onKey = (event) => {
    if (event.repeat) return;

    // leave typing in text boxes and focused HTML buttons alone
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;

    const key = event.key === ' ' ? 'Space' : event.key;
    const handler = handlers[key];
    if (handler) {
      event.preventDefault();
      handler();
    }
  };

  window.addEventListener('keydown', onKey);
  scene.events.once('shutdown', () => window.removeEventListener('keydown', onKey));
}
