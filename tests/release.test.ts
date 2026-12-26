import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { parseReleaseTag } from '../scripts/prepare-release';
import { needsPublish } from '../scripts/publish-npm';

test('release tags target latest and prereleases only update next', () => {
  assert.deepEqual(parseReleaseTag('v0.0.2'), { version: '0.0.2', channel: 'latest' });
  assert.deepEqual(parseReleaseTag('v1.2.0-rc.1'), { version: '1.2.0-rc.1', channel: 'next' });
  for (const tag of [
    'main',
    '1.0.0',
    'v1.2',
    'v01.2.3',
    'v1.2.3-rc.01',
    'v1.2.3-rc..1',
    'v1.2.3/foo',
    'v1.2.3+build',
  ]) {
    assert.throws(() => parseReleaseTag(tag), tag);
  }
});

const metadata = {
  'dist-tags': { latest: '0.0.2', next: '0.1.0-beta.2' },
  versions: { '0.0.2': { dist: { integrity: 'sha512-same' } } },
};

test('only missing versions are published when resuming an interrupted release', () => {
  assert.equal(needsPublish('core', 'v0.0.2', 'sha512-same', metadata), false);
  assert.equal(needsPublish('dom', 'v0.0.3', 'sha512-new', metadata), true);
  assert.throws(() => needsPublish('react', 'v0.0.2', 'sha512-other', metadata), /different/);
});

test('an older tag cannot move latest or next backwards', () => {
  assert.throws(() => needsPublish('core', 'v0.0.1', 'hash', metadata), /latest/);
  assert.throws(() => needsPublish('core', 'v0.1.0-beta.1', 'hash', metadata), /next/);
  assert.equal(needsPublish('core', 'v0.1.0-rc.1', 'hash', metadata), true);
});
