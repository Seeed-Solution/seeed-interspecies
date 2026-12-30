import { sections, destinationQuery } from './project-destination.js';

// These values are resolved at build time. A static Pages deployment needs
// neither a member session nor an API, even when previewed on localhost.
export function communityMode(env = {}) {
  const flag = env.PUBLIC_COMMUNITY_ENABLED?.trim().toLowerCase();
  const enabled = flag ? flag === 'true' : !!env.PUBLIC_COMMUNITY_ORIGIN?.trim();
  return {
    enabled,
    projectPath: enabled ? '/network/submit/' : '/network/write/',
    sharePath: enabled ? '/network/submit/' : '/network/write/',
  };
}

export const community = communityMode(import.meta.env);

// These sections also collect projects. Discussions only understand community themes.
export function contributePath(theme, scene = '') {
  if (!community.enabled && sections.some(section => section.id === theme)) return community.sharePath;
  return community.sharePath + destinationQuery({theme,scene});
}
