/**
 * The phone's Back button. In the game it does what "Step back" does: it closes the sheet on top, puts away what is held up, steps away from
 * a thing, and in the middle of a room it opens the menu. Only on the title screen does it leave.
 *
 * A browser tells a page about Back only when there is an entry of the page's own to go back from, so one is kept in the history.
 */
export function handleBack(playing: () => boolean, back: () => void): () => void {
  let trap = false;
  const arm = () => { if (trap || !playing()) return; trap = true; history.pushState({ nov: 1 }, ''); };
  // Chrome passes over entries made before the page was touched
  addEventListener('pointerup', arm, true); addEventListener('keydown', arm, true);
  addEventListener('popstate', () => {
    if (!trap) return;
    trap = false;
    if (!playing()) { history.back(); return; }
    back(); arm();
  });
  // the page loaded itself again: the entry from before is still there
  if ((history.state as { nov?: number } | null)?.nov) trap = true;
  // a game begins a moment after the tap that began it, so that is a time to look as well
  return arm;
}
