// Run after building each mode, including builds with a non-root base.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { THEMES } from '../src/data/themes.js';
import { communityApiOrigin } from '../src/lib/community-origin.js';

const [mode, dist = 'dist', prefix = ''] = process.argv.slice(2);
assert.ok(['members', 'static'].includes(mode), 'Usage: node tests/check-community-build.mjs static|members [dist] [base path]');
const enabled = mode === 'members';
const base = prefix.replace(/\/+$/, '');
const html = page => readFileSync(join(dist,page,'index.html'),'utf8');
const hasLink = (page,path) => assert.ok(html(page).includes('href="' + base + path.replaceAll('&','&amp;') + '"'), page + ' → ' + path);

const editor = enabled ? '/network/submit/' : '/network/write/';
for (const page of ['', 'projects', 'news']) hasLink(page, editor);
const joinPage = html('join');
assert.doesNotMatch(joinPage, /<form|join-options|Preview email|join-preview|预览邮件草稿/);
// The guide explains how to take part. Only the destination pages offer actions.
const guide = joinPage.match(/<main\b[^>]*>([\s\S]+?)<\/main>/)?.[1];
assert.ok(guide);
assert.match(guide, /<ol\b/);
assert.match(guide, /BuzzCam/);
assert.deepEqual(Array.from(guide.matchAll(/<a\b[^>]* href="([^"]+)"/g), match => match[1]),
  [base + '/network/', base + '/news/#calendar']);
assert.ok(guide.includes(enabled ? '提交项目' : '写博客'));
assert.equal(guide.includes('审核通过'), enabled);
assert.ok(html('news').includes('id="calendar"'));
if (enabled) hasLink('join','/network/login/');
for (const [page,theme] of [['hardware','hardware'],['hardware/sensors','hardware'],['applications','applications'],['network/data','data'],['news','field'],['network/events','field']]) {
  const path = theme === 'field' ? '?theme=field&scene=events' : enabled ? '?theme=' + theme : '';
  hasLink(page,editor + path);
  assert.equal(html(page).includes('id="published-projects"'),enabled,page);
}
for (const name of readdirSync(dist,{recursive:true}).filter(n=>n.endsWith('.html'))) {
  assert.doesNotMatch(readFileSync(join(dist,name),'utf8'), /href="[^"]*\/join\/\?type=/, name);
}
for (const page of ['network','network/works']) hasLink(page,enabled ? '/network/submit/' : '/network/write/');
for (const route of ['login','submit','account','member','project','review']) {
  const page = 'network/' + route;
  const content = html(page);
  assert.equal(content.includes('data-workspace="' + route + '"'),enabled,page);
  const fallback = content.match(/<section[^>]+id="member-fallback"[^>]*>/)?.[0];
  assert.ok(fallback,page);
  assert.equal(/\shidden\b/.test(fallback),enabled,page);
  hasLink(page,'/projects/');
  hasLink(page,'/network/write/');
}
for (const {id,scenes} of THEMES) {
  const path = enabled ? '/network/submit/' : '/network/write/';
  hasLink('network/topics/'+id,path+'?theme='+id);
  for (const scene of scenes) {
    hasLink('network/topics/'+id+'/'+scene,path+'?theme='+id+'&scene='+scene);
    if (id === 'field') continue;
    hasLink('projects/'+scene,path+'?theme='+id+'&scene='+scene);
    assert.equal(html('projects/'+scene).includes('id="published-projects"'),enabled,scene);
  }
}
assert.equal(/<[^>]+ data-community-matches\b/.test(html('network')),enabled);
assert.equal(html('network/blog').includes('id="published-projects"'),enabled);
if (enabled) {
  hasLink('','/network/login/');
  const api = communityApiOrigin(process.env.PUBLIC_COMMUNITY_ORIGIN, process.env.PAGES_ORIGIN);
  if (api) {
    const assets = join(dist, '_astro');
    assert.ok(readdirSync(assets).some(name => name.endsWith('.js') &&
      readFileSync(join(assets, name), 'utf8').includes(api)), 'Missing configured API origin in the member build');
  }
} else {
  for (const name of readdirSync(dist,{recursive:true}).filter(n=>n.endsWith('.html'))) {
    const content = readFileSync(join(dist,name),'utf8');
    assert.doesNotMatch(content, /<a\b[^>]+href="[^"]*\/network\/(login|account|member|project|review|submit)\//, name);
    assert.doesNotMatch(content, /<[^>]+ (?:data-account\b|id="published-projects")/, name);
  }
}
console.log('Verified community routes for ' + mode + ' at ' + (base || '/'));
