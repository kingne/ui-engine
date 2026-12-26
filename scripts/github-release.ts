import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { env } from 'node:process';
import { parseReleaseTag } from './prepare-release';

const repository = 'kingne/ui-engine';

interface ReleaseOptions {
  cwd?: string;
  gh?: (...args: string[]) => string;
}

export function createGitHubRelease(tag: string, sha: string, options: ReleaseOptions = {}) {
  const { version, channel } = parseReleaseTag(tag);
  assert.equal(channel, 'latest', 'Only stable releases deploy the website');
  const git = (...args: string[]) =>
    execFileSync('git', args, { cwd: options.cwd, encoding: 'utf8' }).trim();
  const gh = options.gh ?? ((...args) => execFileSync('gh', args, { encoding: 'utf8' }).trim());
  assert.equal(git('rev-parse', `refs/tags/${tag}^{commit}`), sha, 'Release tag moved');

  // Include drafts. A failed lookup must never be treated as a missing release.
  const existing = () =>
    gh(
      'api',
      `repos/${repository}/releases?per_page=100`,
      '--paginate',
      '--jq',
      `.[] | select(.tag_name == "${tag}") | .html_url`,
    );
  const url = existing();
  if (url) return url;

  // GitHub generates PR notes. Include direct pushes to main in the same tag range.
  const previous = git('tag', '--merged', sha, '--sort=-version:refname', '--list', 'v*')
    .split('\n')
    .find((ref) => /^v\d+\.\d+\.\d+$/.test(ref) && Bun.semver.order(ref.slice(1), version) < 0);
  const commits = git(
    'log',
    '--first-parent',
    '--no-merges',
    '--invert-grep',
    '--grep=^chore: sync npm release v',
    '--max-count=100',
    '--format=- %s (%h)',
    previous ? `${previous}..${sha}` : sha,
  );
  const links = [
    '[组件文档](https://ui-engine.kingoldluck.chatgpt.site/#overview)',
    `[npm](https://www.npmjs.com/package/@kingne/ui-engine-react/v/${version})`,
    `[Registry](https://cdn.jsdelivr.net/npm/@kingne/ui-engine-registry@${version}/r/registry.json)`,
  ].join(' · ');
  try {
    return gh(
      'release',
      'create',
      tag,
      '--repo',
      repository,
      '--verify-tag',
      '--title',
      `UI Engine ${tag}`,
      '--generate-notes',
      ...(previous ? ['--notes-start-tag', previous] : []),
      '--notes',
      commits ? `${links}\n\n## 提交摘要\n\n${commits}` : links,
    );
  } catch (error) {
    // Another writer may have won the race, or GitHub may have lost the response.
    const created = existing();
    if (created) return created;
    throw error;
  }
}

if (import.meta.main) {
  const tag = process.argv[2] ?? '';
  assert.equal(env.GITHUB_EVENT_NAME, 'push');
  assert.equal(env.GITHUB_REPOSITORY, repository);
  assert.equal(env.GITHUB_REF, `refs/tags/${tag}`);
  console.log(createGitHubRelease(tag, env.GITHUB_SHA ?? ''));
}
