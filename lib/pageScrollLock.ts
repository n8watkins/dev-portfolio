/**
 * Holds the page still behind the contact panel: `html.modal-open`
 * (app/globals.css) hides its overflow.
 *
 * Without moving it sideways: where scrollbars take room, hiding the overflow
 * widens the page by the bar and its centered content slides sideways under the
 * modal. The room it lost is put back as `--modal-gutter`, padding the body
 * keeps clear.
 */
export function lockPageScroll(lock: boolean): void {
  const root = document.documentElement
  if (!lock) {
    root.classList.remove('modal-open')
    root.style.removeProperty('--modal-gutter')
    return
  }
  if (root.classList.contains('modal-open')) return
  const before = root.clientWidth
  root.classList.add('modal-open')
  const lost = root.clientWidth - before
  if (lost > 0) root.style.setProperty('--modal-gutter', `${lost}px`)
}
