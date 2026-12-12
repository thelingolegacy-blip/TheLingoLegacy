import test from 'node:test';
import assert from 'node:assert/strict';
import { listPageDestinations, navigateToPageDestination } from '../../packages/mr-lingo-worldwalk/src/page-navigation.mjs';

function makeElement(id, label, kind = 'section') {
  return {
    getAttribute(name) {
      return ({ 'data-worldwalk-destination': id, 'aria-label': label, 'data-worldwalk-kind': kind })[name] ?? null;
    },
    textContent: label,
    scrollCalls: [],
    focusCalls: [],
    scrollIntoView(options) { this.scrollCalls.push(options); },
    focus(options) { this.focusCalls.push(options); },
  };
}
function makeRoot(elements) {
  return { querySelectorAll(selector) { assert.equal(selector, '[data-worldwalk-destination]'); return elements; } };
}

test('discovers explicit semantic destinations only', () => {
  const root = makeRoot([makeElement('tops', 'Tops aisle', 'aisle'), makeElement('books', 'Reading room')]);
  assert.deepEqual(listPageDestinations(root).map(({ id, label, kind }) => ({ id, label, kind })), [
    { id: 'tops', label: 'Tops aisle', kind: 'aisle' }, { id: 'books', label: 'Reading room', kind: 'section' },
  ]);
});
test('scrolls and focuses the registered destination', () => {
  const tops = makeElement('tops', 'Tops aisle', 'aisle');
  const events = [];
  const result = navigateToPageDestination({ root: makeRoot([tops]), destinationId: 'tops', onDestination: item => events.push(item) });
  assert.equal(result.navigated, true);
  assert.deepEqual(tops.scrollCalls, [{ behavior: 'smooth', block: 'center' }]);
  assert.deepEqual(tops.focusCalls, [{ preventScroll: true }]);
  assert.deepEqual(events, [{ id: 'tops', label: 'Tops aisle', kind: 'aisle' }]);
});
test('honors reduced motion', () => {
  const target = makeElement('lesson', 'Lesson');
  navigateToPageDestination({ root: makeRoot([target]), destinationId: 'lesson', reducedMotion: true });
  assert.deepEqual(target.scrollCalls, [{ behavior: 'auto', block: 'center' }]);
});
test('unregistered destinations fail without moving the page', () => {
  const target = makeElement('tops', 'Tops aisle');
  assert.deepEqual(navigateToPageDestination({ root: makeRoot([target]), destinationId: 'checkout' }), {
    navigated: false, reason: 'destination_not_registered',
  });
  assert.equal(target.scrollCalls.length, 0);
});
