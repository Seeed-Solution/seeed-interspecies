// Only repository roots. Do not accept profiles, credentials, tokens in query
// strings, /issues, /tree, or arbitrary paths for GitHub API calls.
export function repositoryName(value) {
  const match = typeof value === 'string' && /^https:\/\/github\.com\/([a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?)\/([a-z0-9_.-]{1,104})\/?$/i.exec(value.trim());
  if (!match) return '';
  const name = match[2].replace(/\.git$/i,'');
  if (!name || name.length > 100 || /^\.+$/.test(name)) return '';
  return match[1] + '/' + name;
}
