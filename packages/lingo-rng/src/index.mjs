import { UINT32_RANGE, readWebCrypto, sampleBelow, denseArray, compileWeighted } from './internal.mjs';
export function secureRandom() {
  return readWebCrypto() / UINT32_RANGE;
}
export function secureInt(min, max) {
  if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max) || min > max) {
    throw new RangeError('invalid integer bounds');
  }
  return min + sampleBelow(max - min + 1);
}
export function secureShuffle(items) {
  const result = [...denseArray(items)];
  for (let i = result.length - 1; i > 0; i--) {
    const j = sampleBelow(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export function securePick(items) {
  denseArray(items);
  if (!items.length) throw new RangeError('empty choices');
  return items[sampleBelow(items.length)];
}
export function createWeightedPicker(entries) {
  const pick = compileWeighted(entries);
  // No public entropy injection, including via extra arguments.
  return () => pick();
}
export function secureWeightedPick(entries) {
  return createWeightedPicker(entries)();
}
