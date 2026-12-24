import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canStand, fixtureDistance, zones, zoneAt } from '../../world/map.ts';
import { tourRooms, tourRoute } from './tourRooms.ts';

test('the public tour covers every campus room exactly once', () => {
  assert.equal(tourRooms.length, 9);
  assert.deepEqual(new Set(tourRooms.map(room => room.zone)), new Set(zones));
});

for (const { zone, pins } of tourRooms) {
  test(zone.name + ' tour stops are reachable from the door and from each other', () => {
    assert.equal(pins.length, 2);
    let start = zone.entry;
    for (const pin of [...pins, ...pins.toReversed()]) {
      assert.equal(pin.fixture.zoneId, zone.id);
      const path = tourRoute(zone, start, pin.fixture, pin);
      assert.ok(path.length);
      for (const point of path) {
        assert.ok(canStand(point.x, point.y));
        assert.equal(zoneAt(point.x, point.y), zone);
      }
      start = path.at(-1);
      assert.ok(fixtureDistance(pin.fixture, start.x, start.y) < 80, pin.label);
    }
  });
}
