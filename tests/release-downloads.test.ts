import { afterAll, test } from 'bun:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { packages, parseReleaseTag } from '../scripts/prepare-release';
import { verifyRelease } from '../scripts/verify-release';

const root = mkdtempSync(join(tmpdir(), 'ui-engine-downloads-'));
afterAll(() => rmSync(root, { recursive: true, force: true }));

async function fixture(tag = 'v1.2.3') {
  const { version, channel } = parseReleaseTag(tag);
  const dist = mkdtempSync(join(root, 'dist-'));
  const responses = new Map<string, string | Uint8Array<ArrayBuffer>>();
  const calls: string[] = [];
  const index = JSON.stringify({ items: [{ name: 'button' }, { name: 'tabs' }] });
  const files = {
    'registry.json': index,
    'r/registry.json': index,
    'r/button.json': '{"name":"button"}',
    'r/tabs.json': '{"name":"tabs"}',
  };
  const cdn = `https://cdn.jsdelivr.net/npm/@kingne/ui-engine-registry@${version}/`;
  const entries: Record<string, string> = {};
  for (const [name, text] of Object.entries(files)) {
    entries[`package/${name}`] = text;
    responses.set(cdn + name, text);
  }
  for (const part of packages) {
    const name = `@kingne/ui-engine-${part}`;
    const filename = `ui-engine-${part}-${version}.tgz`;
    const url = `https://registry.npmjs.org/${name}`;
    const tarball = `${url}/-/${filename}`;
    const archive = new Bun.Archive(part === 'registry' ? entries : { 'package/index.js': part });
    const bytes = new Uint8Array(await archive.bytes());
    await Bun.write(join(dist, `kingne-${filename}`), bytes);
    const integrity = `sha512-${createHash('sha512').update(bytes).digest('base64')}`;
    responses.set(
      url,
      JSON.stringify({
        name,
        'dist-tags': { [channel]: version },
        versions: { [version]: { dist: { tarball, integrity } } },
      }),
    );
    responses.set(tarball, bytes);
  }
  async function request(url: string) {
    calls.push(url);
    const body = responses.get(url);
    return body ? new Response(body) : new Response(null, { status: 404 });
  }
  return { tag, cdn, calls, responses, options: { dist, request, timeoutMs: 0 } };
}

const core = 'https://registry.npmjs.org/@kingne/ui-engine-core';

test('an exact prerelease checks next, four archives, both indexes and every CDN item', async () => {
  const { tag, options, calls, responses } = await fixture('v1.2.3-rc.1');
  await verifyRelease(tag, options);
  assert.equal(calls.length, 12);
  assert.deepEqual(new Set(calls), new Set(responses.keys()));
});

test('stale metadata, missing tarballs and transient CDN errors only retry the pending URL', async () => {
  const { tag, cdn, options, calls } = await fixture();
  const pending = new Map([
    [
      core,
      Response.json({
        name: '@kingne/ui-engine-core',
        'dist-tags': { latest: '1.2.2' },
        versions: {},
      }),
    ],
    [`${core}/-/ui-engine-core-1.2.3.tgz`, new Response(null, { status: 404 })],
    [`${cdn}r/registry.json`, new Response(null, { status: 503 })],
    [`${cdn}r/tabs.json`, new Response(null, { status: 429 })],
  ]);
  await verifyRelease(tag, {
    ...options,
    timeoutMs: 2000,
    intervalMs: 0,
    async request(url) {
      const first = pending.get(url);
      if (!first) return options.request(url);
      pending.delete(url);
      return first;
    },
  });
  assert.equal(pending.size, 0);
  assert.equal(calls.length, 12);
});

test('npm serving metadata without the actual tarball times out before any CDN requests', async () => {
  const { tag, options, calls, responses } = await fixture();
  responses.delete(`${core}/-/ui-engine-core-1.2.3.tgz`);
  await assert.rejects(verifyRelease(tag, options), /Timed out.*core-1\.2\.3\.tgz.*404/);
  assert.equal(calls.length, 2);
});

test('a newer npm channel, a conflicting integrity or changed content blocks synchronization', async () => {
  const { tag, cdn, options, responses } = await fixture();
  const original = String(responses.get(core));
  responses.set(core, original.replace('"latest":"1.2.3"', '"latest":"1.2.4"'));
  await assert.rejects(verifyRelease(tag, options), /already at 1.2.4/);
  responses.set(core, original.replace('sha512-', 'sha512-other'));
  await assert.rejects(verifyRelease(tag, options), /npm integrity mismatch/);
  responses.set(core, original);
  responses.set(`${cdn}r/tabs.json`, '{"name":"stale"}');
  await assert.rejects(verifyRelease(tag, options), /tabs.json differs from npm/);
  responses.set(`${core}/-/ui-engine-core-1.2.3.tgz`, 'invalid');
  await assert.rejects(verifyRelease(tag, options), /differs from the tested archive/);
});
