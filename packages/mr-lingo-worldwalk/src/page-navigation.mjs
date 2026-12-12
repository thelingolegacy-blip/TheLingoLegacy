/**
 * DOM adapter for WorldWalk's 2D experience mode.
 * It uses explicit semantic destination markers, never screen coordinates.
 */
export function listPageDestinations(root) {
  if (!root || typeof root.querySelectorAll !== 'function') return [];
  return [...root.querySelectorAll('[data-worldwalk-destination]')].map(element => ({
    id: element.getAttribute('data-worldwalk-destination'),
    label: element.getAttribute('aria-label') || element.textContent?.trim() || '',
    kind: element.getAttribute('data-worldwalk-kind') || 'section',
    element,
  })).filter(destination => typeof destination.id === 'string' && destination.id.length > 0);
}

export function navigateToPageDestination({ root, destinationId, reducedMotion = false, onDestination }) {
  const destination = listPageDestinations(root).find(item => item.id === destinationId);
  if (!destination) return { navigated: false, reason: 'destination_not_registered' };
  const element = destination.element;
  if (typeof element.scrollIntoView === 'function') {
    element.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
  }
  if (typeof element.focus === 'function') element.focus({ preventScroll: true });
  if (typeof onDestination === 'function') {
    onDestination({ id: destination.id, label: destination.label, kind: destination.kind });
  }
  return { navigated: true, destination: { id: destination.id, label: destination.label, kind: destination.kind } };
}
