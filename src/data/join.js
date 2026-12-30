import { THEMES } from './themes.js';
import { SOURCES } from './network.js';

// Keep old bookmarks useful without forwarding contact information or arbitrary URLs.
export const LEGACY_JOIN = {
  early: '/hardware/#start', sensor: '/hardware/sensors/#add-your-own',
  project: '/projects/', contribute: '/projects/',
  node: '/network/data/', access: '/network/data/#directory',
  application: '/applications/#ideas', event: '/news/#calendar',
};

export function legacyJoinPath(params) {
  const type = params.get('type');
  if (!Object.hasOwn(LEGACY_JOIN,type)) return '';
  let path = LEGACY_JOIN[type];
  const project = params.get('project');
  if (type === 'contribute' && THEMES.some(t => t.id !== 'field' && t.scenes.includes(project))) {
    path = '/projects/' + project + '/#contribute';
  }
  const source = params.get('source');
  if (type === 'access' && SOURCES.some(s => s.id === source)) path = '/network/data/#' + source;
  const lang = params.get('lang');
  return ['en','zh'].includes(lang) ? path.replace(/(?=#|$)/, '?lang=' + lang) : path;
}
