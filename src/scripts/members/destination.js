import { sceneName, GENERAL, destinationLabels, destinations, supportedDestinations, validDestination } from '../../lib/project-destination.js';
import { api, page, tr, contextualPublishing } from './client.js';
import { button, el, link, message, notice, report, row } from './ui.js';

function option(value, label) {
  const node = el('option','',label);
  node.value = value;
  return node;
}

export function destinationLine(item, { published = false, label = true } = {}) {
  const line = el('div','project-destination');
  if (label) line.append(el('strong','',published ? ['发布位置','Published in'] : ['投稿去向','Destination']));
  const { theme, scene } = item;
  if (published && validDestination(theme,scene)) {
    const path = destinations.find(t => t.id === theme)?.path;
    const url = path ? import.meta.env.BASE_URL.replace(/\/+$/, '') + path + '#published-projects'
      : theme === GENERAL ? page('blog') : page('topics',theme + '/' + (scene ? scene + '/#entries' : '#published-projects'));
    line.append(link(destinationLabels(item),url,'link-go'));
  } else line.append(el('span','',destinationLabels(item)));
  return line;
}

// Both the editor and the review queue use exactly the same scene membership.
function sceneOptions(select, themeId, selected, allLabel) {
  const ids = destinations.find(t => t.id === themeId)?.scenes || [];
  select.replaceChildren(option('',allLabel));
  for (const id of ids) {
    const topic = sceneName(id);
    select.append(option(id,[topic.zh,topic.en]));
  }
  select.value = ids.includes(selected) ? selected : '';
  select.disabled = !ids.length;
  select.classList.toggle('is-set',!!select.value);
}

export function chooseDestination(initial, changed) {
  const available = supportedDestinations(contextualPublishing);
  const supported = available.some(entry => entry.id === initial.theme);
  let theme = supported && validDestination(initial.theme,initial.scene) ? initial.theme : '';
  const box = el('section','member-card destination-picker');
  const heading = el('h2','t-h3',['投稿去向','Where to publish']);
  heading.id = 'destination-heading';
  box.setAttribute('aria-labelledby',heading.id);
  const required = el('span','destination-required',['必选','Required']);
  const choices = el('div','chip-group');
  choices.setAttribute('role','group');
  choices.setAttribute('aria-labelledby',heading.id);
  const sceneField = el('label','member-field');
  const scene = el('select','select');
  scene.name = 'scene';
  sceneField.append(el('span','',['关联场景（选填）','Related scene (optional)']),scene);
  const note = message();
  note.id = 'destination-error';
  choices.setAttribute('aria-describedby',note.id);
  const summary = el('div','destination-summary');
  summary.setAttribute('aria-live','polite');
  const read = () => ({theme,scene:scene.value});
  function updateSummary() {
    summary.parentElement.hidden = !theme;
    summary.replaceChildren();
    if (!theme) return;
    summary.append(destinationLine(read()));
    summary.append(el('p','member-hint',theme === GENERAL ? [
      '审核通过后展示在社区作品和你的公开主页。',
      'After approval your project appears in the gallery and on your profile.',
    ] : [
      '审核通过后，作品会出现在这里和你的公开主页。',
      'After approval your project appears here and on your profile.',
    ]));
  }
  function selectTheme(selectedScene) {
    for (const chip of choices.children) chip.setAttribute('aria-pressed',String(chip.dataset.theme === theme));
    sceneOptions(scene,theme,selectedScene,['不关联具体场景','No specific scene']);
    sceneField.hidden = scene.disabled;
    updateSummary();
  }
  for (const entry of available) {
    const chip = button([entry.zh,entry.en],() => {
      if (theme === entry.id) return;
      theme = entry.id;
      notice(note);
      selectTheme('');
      changed();
    },'chip');
    chip.dataset.theme = entry.id;
    choices.append(chip);
  }
  scene.onchange = () => {
    scene.classList.toggle('is-set',!!scene.value);
    updateSummary();
    changed();
  };
  const settings = el('div','grid gap-3');
  const toggle = button('',() => expand(settings.hidden),'link-go');
  function expand(open) {
    settings.hidden = !open;
    toggle.replaceChildren(el('span','',open ? ['收起','Close'] : ['更改','Change']));
    toggle.setAttribute('aria-expanded',String(open));
  }
  settings.append(row(heading,required),choices,note,sceneField);
  box.append(row(summary,toggle),settings);
  selectTheme(initial.scene);
  expand(!theme);
  if (initial.theme && !supported) notice(note,[
    '这个栏目暂未开放投稿。请选择其他去向，或稍后再试。',
    'This section is not accepting submissions yet. Choose another destination or try again later.',
  ]);
  function confirm() {
    if (theme) return true;
    expand(true);
    notice(note,['请选一个主题，或选择「仅投社区作品」。','Choose a theme or select Community gallery only.']);
    note.classList.add('is-error');
    choices.firstElementChild.focus({preventScroll:true});
    box.scrollIntoView({block:'center'});
    return false;
  }
  return {box,read,confirm};
}

export function reviewFilters(onChange) {
  const theme = el('select','select');
  const scene = el('select','select');
  theme.name = 'theme';
  scene.name = 'scene';
  const fields = el('div','review-filters');
  for (const [input,label] of [[theme,['投稿去向','Destination']],[scene,['关联场景','Scene']]]) {
    const field = el('label','member-field');
    field.append(el('span','',label),input);
    fields.append(field);
  }
  theme.append(option('',['全部去向','All destinations']),...supportedDestinations(contextualPublishing).map(t=>option(t.id,[t.zh,t.en])));
  function resetScenes() {
    sceneOptions(scene,theme.value,'',['全部场景','All scenes']);
    scene.parentElement.hidden = scene.disabled;
  }
  resetScenes();
  theme.onchange = () => {
    theme.classList.toggle('is-set',!!theme.value);
    resetScenes();
    onChange();
  };
  scene.onchange = () => {
    scene.classList.toggle('is-set',!!scene.value);
    onChange();
  };
  return {fields,read:()=>({theme:theme.value,scene:scene.value})};
}

// Moving a submission is separate from publishing or returning it.
export function groupEditor(item, onDirty = () => {}) {
  const box = el('section','grid gap-3');
  const current = el('div');
  const note = message();
  const fields = el('div','review-filters');
  const theme = el('select','select');
  const scene = el('select','select');
  for (const [select,label] of [[theme,['所属主题','Topic']],[scene,['关联场景','Scene']]]) {
    const wrap = el('label','member-field');
    wrap.append(el('span','',label),select);
    fields.append(wrap);
  }
  for (const entry of supportedDestinations(contextualPublishing)) theme.append(option(entry.id,[entry.zh,entry.en]));
  const published = item.status === 'published';
  const save = button(['保存分组','Save group'],async () => {
    if (published && !confirm(tr('确认更改已发布项目的展示位置？','Move this published project?'))) return;
    box.inert=true;
    try {
      const result=await api('/admin/projects/'+item.id+'/destination','POST',{
        theme:theme.value,scene:scene.value,version:item.version,
      });
      Object.assign(item,result);
      reset();
      notice(note,published ? ['已更新公开展示位置。','Public listing updated.'] :
        ['分组已保存，项目仍在审批中。','Group saved. The project is still in review.']);
    } catch(error) { report(note,error); }
    finally { box.inert=false; }
  },'btn btn--secondary btn--sm');
  const cancel = button(['还原选择','Reset'],reset,'link-go');
  function update() {
    const dirty=theme.value!==item.theme || scene.value!==item.scene;
    save.disabled=!dirty;
    cancel.hidden=!dirty;
    onDirty(dirty);
    notice(note,dirty ? ['请先保存分组或还原选择。','Save or reset the group selection first.'] : '');
  }
  function populate(value) {
    sceneOptions(scene,theme.value,value,['不关联场景','No specific scene']);
    scene.parentElement.hidden=scene.disabled;
    update();
  }
  function reset() {
    current.replaceChildren(destinationLine(item,{published}));
    theme.value=item.theme;
    populate(item.scene);
  }
  theme.onchange=()=>populate('');
  scene.onchange=update;
  box.append(current,fields,row(save,cancel),note);
  reset();
  return box;
}
