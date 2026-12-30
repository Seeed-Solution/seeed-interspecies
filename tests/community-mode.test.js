import assert from 'node:assert/strict';
import { test } from 'node:test';
import { communityMode } from '../src/lib/community-mode.js';
import { AUDIENCES } from '../src/data/audiences.js';
import { legacyJoinPath } from '../src/data/join.js';

test('an unconfigured Pages build preserves proposal and GitHub Discussions routes', () => {
  const mode = communityMode();
  assert.deepEqual(mode, {enabled:false, projectPath:'/network/write/', sharePath:'/network/write/'});
  assert.equal(AUDIENCES.find(a=>a.zh==='科研人员').primary.path,mode.projectPath);
});

test('legacy join bookmarks preserve only known targets and language', () => {
  const path = value => legacyJoinPath(new URLSearchParams(value));
  assert.equal(path('type=contribute&project=buzzcam&lang=zh&email=secret'),'/projects/buzzcam/?lang=zh#contribute');
  assert.equal(path('type=access&source=deep-bay-water'),'/network/data/#deep-bay-water');
  assert.equal(path('type=contribute&project=//example.com'),'/projects/');
  assert.equal(path('type=event&event=host'),'/news/#calendar');
  assert.equal(path('type=constructor'),'');
});

test('the API is opt-in and explicit disable wins over a configured origin', () => {
  const origin = { PUBLIC_COMMUNITY_ORIGIN:'https://api.example.test' };
  for (const env of [origin, {PUBLIC_COMMUNITY_ENABLED:'true'}]) {
    const mode = communityMode(env);
    assert.equal(mode.enabled,true);
    assert.equal(mode.projectPath,'/network/submit/');
    assert.equal(mode.sharePath,'/network/submit/');
  }
  for (const env of [
    { PUBLIC_COMMUNITY_ORIGIN:' ' },
    { ...origin, PUBLIC_COMMUNITY_ENABLED:'false' },
    { ...origin, PUBLIC_COMMUNITY_ENABLED:'typo' },
  ]) assert.equal(communityMode(env).enabled,false);
});

test('publication destinations cover editorial sections and validate project context', async () => {
  const {destinationFromQuery, destinationQuery, destinationLabels, validDestination,sections} =
    await import('../src/lib/project-destination.js');
  for (const section of sections) {
    const query = destinationQuery({theme:section.id});
    const data = destinationFromQuery(new URLSearchParams(query));
    assert.deepEqual(data,{theme:section.id,scene:''});
    assert.ok(destinationLabels(data)[0].includes(section.zh));
    assert.equal(validDestination(section.id,'buzzcam'),false);
  }
  assert.ok(validDestination('insects','buzzcam'));
  assert.match(destinationLabels({theme:'insects',scene:'buzzcam'})[0],/BuzzCam/);
  assert.equal(destinationQuery({theme:'wetlands',scene:'buzzcam'}),'');
});

test('an older API only receives the original project destinations', async () => {
  const {supportedDestinations, sections, destinations} = await import('../src/lib/project-destination.js');
  const previous = supportedDestinations(false).map(t => t.id);
  assert.ok(previous.includes('general') && previous.includes('insects') && previous.includes('field'));
  for (const section of sections) assert.ok(!previous.includes(section.id));
  assert.deepEqual(supportedDestinations(true), destinations);
});

test('project links accept public repository roots only', async () => {
  const {repositoryName} = await import('../src/lib/project-repository.js');
  assert.equal(repositoryName('https://github.com/Maker-1/field_kit.git/'),'Maker-1/field_kit');
  for (const url of ['https://github.com/user','https://github.com/a/b/../../c',
    'https://user:pass@github.com/u/p','https://github.com/u/p?token=hidden',
    'https://github.com.invalid/u/p','https://github.com/u/.','http://github.com/u/p']) {
    assert.equal(repositoryName(url),'');
  }
});
