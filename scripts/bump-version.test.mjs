import assert from 'node:assert/strict';
import test from 'node:test';
import {nextVersion, stamp} from './bump-version.mjs';

test('stamp is yymmddhh in local time', () => {
  assert.equal(stamp(new Date(2026, 11, 2, 21, 30)), 26120221);
  assert.equal(stamp(new Date(2027, 0, 5, 3, 0)), 27010503);
  assert.equal(stamp(new Date(2026, 11, 2, 0, 5)), 26120200);
});

test('stamp stays below the Android versionCode limit until 2099', () => {
  assert.ok(stamp(new Date(2099, 11, 31, 23)) < 2_100_000_000);
});

test('next version uses the clock when it is ahead', () => {
  const now = new Date(2026, 11, 2, 21, 0);
  assert.equal(nextVersion({versionCode: 9, buildNumber: '9'}, now), 26120221);
});

test('next version increases within the same hour', () => {
  const now = new Date(2026, 11, 2, 21, 45);
  assert.equal(nextVersion({versionCode: 26120221, buildNumber: '26120221'}, now), 26120222);
});

test('next version never goes backwards if the clock is behind', () => {
  const now = new Date(2026, 11, 2, 9, 0);
  assert.equal(nextVersion({versionCode: 26120221, buildNumber: '26120221'}, now), 26120222);
});

test('next version takes the higher of the two stores', () => {
  const now = new Date(2026, 0, 1, 0, 0);
  assert.equal(nextVersion({versionCode: 26120221, buildNumber: '26120300'}, now), 26120301);
});
