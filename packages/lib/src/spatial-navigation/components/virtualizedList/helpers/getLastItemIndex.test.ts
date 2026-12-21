import { getLastLeftItemIndex, getLastRightItemIndex } from './getLastItemIndex';

const data = Array.from({ length: 10 }, (_, index) => index);
const ITEM_SIZE = 100;

describe.each([
  { name: 'items fit exactly in the list', listSize: 300, expectedLeft: 7, expectedRight: 2 },
  { name: 'last item is partially visible', listSize: 350, expectedLeft: 7, expectedRight: 2 },
  { name: 'all items fit exactly in the list', listSize: 1000, expectedLeft: 0, expectedRight: 9 },
  { name: 'list is larger than its items', listSize: 1200, expectedLeft: 0, expectedRight: 9 },
])('getLastItemIndex when $name', ({ listSize, expectedLeft, expectedRight }) => {
  it.each([
    { type: 'fixed', itemSize: ITEM_SIZE },
    { type: 'dynamic', itemSize: () => ITEM_SIZE },
  ])('returns the expected indexes with a $type item size', ({ itemSize }) => {
    expect(getLastLeftItemIndex<number>(data, itemSize, listSize)).toBe(expectedLeft);
    expect(getLastRightItemIndex<number>(data, itemSize, listSize)).toBe(expectedRight);
  });
});
