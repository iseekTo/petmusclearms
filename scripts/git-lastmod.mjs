import { execFileSync } from 'node:child_process';

// Pass repository-relative files for one route, including its shared content.
export function gitLastmod(root, files) {
  if (!files.length) return undefined;
  const git = (...args) => execFileSync('git', args, {
    cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
  try {
    if (git('rev-parse', '--is-shallow-repository') === 'true') {
      console.warn('Shallow history. Supply full history to generate lastmod.');
      return undefined;
    }
    return git('--literal-pathspecs', 'log', '-1', '--format=%cI', '--', ...files) || undefined;
  } catch {
    console.warn('Git history unavailable. Omit lastmod for this route.');
    return undefined;
  }
}
