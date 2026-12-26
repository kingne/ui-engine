import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { packages, parseReleaseTag } from './prepare-release';

interface VerifyOptions {
  dist?: string;
  request?: (url: string, options: RequestInit) => Promise<Response>;
  timeoutMs?: number;
  intervalMs?: number;
}

export async function verifyRelease(tag: string, options: VerifyOptions = {}) {
  const { version, channel } = parseReleaseTag(tag);
  const { dist = 'dist', request = fetch, timeoutMs = 15 * 60_000, intervalMs = 30_000 } = options;
  const deadline = Date.now() + timeoutMs;

  // A new version can appear in metadata minutes before its tarball is available.
  // Only retry the unavailable URL. A content mismatch must stop the release.
  async function download(url: string, ready?: (body: Buffer) => boolean) {
    for (;;) {
      let response: Response | undefined;
      let body: Buffer | undefined;
      let pending = `waiting for ${channel} to point to ${version}`;
      try {
        response = await request(url, { signal: AbortSignal.timeout(15_000) });
        if (response.ok) body = Buffer.from(await response.arrayBuffer());
      } catch (error) {
        pending = String(error);
      }
      if (body && (!ready || ready(body))) return body;
      if (response && !response.ok) {
        pending = `HTTP ${response.status}`;
        if (![404, 408, 429].includes(response.status) && response.status < 500) {
          throw new Error(`${url}: ${pending}`);
        }
      }
      const remaining = deadline - Date.now();
      if (remaining <= 0) throw new Error(`Timed out verifying ${url}: ${pending}`);
      console.log(`${url}: ${pending}, retrying`);
      await Bun.sleep(Math.min(intervalMs, remaining));
    }
  }

  let archive: Buffer | undefined;
  for (const part of packages) {
    const name = `@kingne/ui-engine-${part}`;
    const filename = `ui-engine-${part}-${version}.tgz`;
    const expected = await Bun.file(join(dist, `kingne-${filename}`)).bytes();
    const integrity = `sha512-${createHash('sha512').update(expected).digest('base64')}`;
    const url = `https://registry.npmjs.org/${name}`;
    const tarball = `${url}/-/${filename}`;
    await download(url, (body) => {
      const metadata = JSON.parse(body.toString());
      assert.equal(metadata.name, name);
      const current = metadata['dist-tags'][channel];
      if (current && Bun.semver.order(current, version) > 0) {
        throw new Error(`${name}: ${channel} already at ${current}`);
      }
      const published = metadata.versions[version];
      if (!published || current !== version) return false;
      assert.equal(published.dist.integrity, integrity, `${name}: npm integrity mismatch`);
      assert.equal(published.dist.tarball, tarball);
      return true;
    });
    const bytes = await download(tarball);
    assert(bytes.equals(expected), `${tarball} differs from the tested archive`);
    if (part === 'registry') archive = bytes;
    console.log(`Verified ${name}@${version}`);
  }

  // Use the exact Registry archive from the release, never a rebuild from main.
  assert(archive);
  const files = await new Bun.Archive(archive).files();
  const index = files.get('package/r/registry.json');
  assert(index);
  const { items }: { items: { name: string }[] } = await index.json();
  assert(items.length > 0);
  const base = `https://cdn.jsdelivr.net/npm/@kingne/ui-engine-registry@${version}/`;
  async function checkFile(path: string) {
    const file = files.get(`package/${path}`);
    assert(file, `Missing ${path} in Registry archive`);
    const bytes = await download(base + path);
    assert(bytes.equals(await file.bytes()), `${base}${path} differs from npm`);
  }
  await checkFile('r/registry.json');
  await checkFile('registry.json');
  for (let i = 0; i < items.length; i += 4) {
    await Promise.all(items.slice(i, i + 4).map(({ name }) => checkFile(`r/${name}.json`)));
  }
  console.log(`Verified both indexes and ${items.length} items on jsDelivr`);
}

if (import.meta.main) await verifyRelease(process.argv[2] ?? '');
