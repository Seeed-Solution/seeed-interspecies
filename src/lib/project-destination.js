import { THEMES } from '../data/themes.js';
import { PROJECT_BY_ID } from '../data/projects.js';

// "general" is an explicit choice, distinct from an unfinished draft.
export const GENERAL = 'general';
export const sections = [
  { id: 'hardware', zh: '硬件与传感器', en: 'Hardware & sensors', path: '/hardware/', scenes: [] },
  { id: 'data', zh: '观测数据', en: 'Observation data', path: '/network/data/', scenes: [] },
  { id: 'applications', zh: '应用案例', en: 'Applications', path: '/applications/', scenes: [] },
];
export const destinations = [
  ...THEMES,
  ...sections,
  { id: GENERAL, zh: '仅投社区作品', en: 'Community gallery only', scenes: [] },
];

// Pages may roll out before the separately deployed API.
export function supportedDestinations(contextualPublishing) {
  return contextualPublishing ? destinations : destinations.filter(entry => !sections.includes(entry));
}

export function validDestination(theme, scene) {
  const target = destinations.find(t => t.id === theme);
  return !!target && (scene === '' || target.scenes.includes(scene));
}

export function destinationFromQuery(query) {
  const theme = query.get('theme') || '';
  const scene = query.get('scene') || '';
  return validDestination(theme, scene) ? {theme,scene} : {theme:'',scene:''};
}

export function destinationQuery({theme,scene = ''}) {
  if (!validDestination(theme, scene)) return '';
  return '?' + new URLSearchParams(scene ? {theme,scene} : {theme});
}

export function sceneName(id) {
  if (id === 'events') return { zh: '社区活动', en: 'Community events' };
  if (id === 'challenge') return { zh: '野外挑战', en: 'Field challenge' };
  const project = PROJECT_BY_ID[id];
  return { zh:project.nameZh, en:project.name };
}

export function destinationLabels({theme,scene}) {
  const topic = destinations.find(t => t.id === theme && theme !== GENERAL);
  const entry = topic?.scenes.includes(scene) && sceneName(scene);
  if (!theme) return ['尚未选择投稿去向','Destination not selected'];
  return ['zh','en'].map(lang => [
    lang === 'zh' ? '社区作品' : 'Community projects',
    topic?.[lang], entry && entry[lang],
  ].filter(Boolean).join('  /  '));
}
