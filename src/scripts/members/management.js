import { groupEditor, destinationLine } from './destination.js';
import { api, page, tr } from './client.js';
import { el, link, button, row, message, notice, report, primary, badge, projectPage, image } from './ui.js';

const path = '/admin/members';
const roles = { owner:['超级管理员','Owner'], reviewer:['审核员','Reviewer'], member:['普通会员','Member'] };
const states = { active:['已激活','Active'], pending:['待登录','Invited'], disabled:['已停用','Disabled'] };
const verbs = {
  invite:['邀请','Invite'], role:['更改角色','Change role'], disable:['停用','Disable'],
  enable:['恢复','Restore'], cancel:['取消邀请','Cancel invitation'], rename:['更新用户名','Rename'],
};
const errors = {
  'unknown-github':['找不到对应的 GitHub 个人账号，请核对用户名。','Check each GitHub username. Only personal accounts can join.'],
  'already-invited':['名单中有重复或已邀请的账号。','Remove duplicate or previously invited accounts.'],
  'invalid-invite':['请填写有效的 GitHub 用户名。','Enter valid GitHub usernames.'],
  'pilot-full':['剩余名额不足。请减少邀请人数或先释放名额。','Not enough seats. Invite fewer people or free a seat.'],
  'owner-required':['只有超级管理员可以管理用户。','Only the owner can manage access.'],
  'github-unavailable':['暂时无法核对 GitHub 账号，请稍后再试。','GitHub lookup is unavailable. Try again later.'],
};

export async function management(root) {
  const status = message();
  const content = el('div');
  const refresh = link(['刷新名单','Refresh list'],page('account','?manage=members'));
  root.append(row(link(['返回我的主页','Back to my profile'],page('account'),'link-go'),refresh),
    el('h1','t-h2 mt-6',['用户管理','Manage members']),status,content);

  function draw(data) {
    const {used,limit,members,events,revision} = data;
    const seats = el('h2','t-h3',['内测名额 '+used+' / '+limit,'Pilot seats '+used+' / '+limit]);
    const form = el('form','grid gap-4 bg-brand-light rounded-2xl p-5 mt-4');
    const names = el('textarea','field');
    names.rows = 2;
    names.required = true;
    names.maxLength = 1000;
    names.autocapitalize = 'none';
    names.spellcheck = false;
    const label = el('label','member-field');
    label.append(el('span','',['GitHub 用户名，可用逗号或换行批量添加','GitHub usernames, separated by commas or new lines']),names);
    const role = el('select','select');
    role.setAttribute('aria-label',tr('邀请角色','Invitation role'));
    for (const value of ['member','reviewer']) role.append(Object.assign(el('option','',roles[value]),{value}));
    const send = el('button',primary,['邀请用户','Invite members']);
    send.disabled = used>=limit;
    form.append(seats,label,row(role,send),el('p','text-sm',[
      '邀请后请自行分享官网链接。审核员可查看待审稿件。待登录的邀请也占用名额。',
      'Share the site link yourself. Reviewers can read private submissions. Pending invitations count toward the limit.',
    ]));
    const list = el('ul','list-none p-0 mt-6');
    const history = el('details','mt-6');
    history.append(el('summary','cursor-pointer font-semibold',['最近操作记录','Recent activity']));
    for (const event of events) {
      const line = el('p','text-sm py-2 border-b border-line');
      line.append(new Date(event.at).toLocaleString()+' · '+event.actor+' · ',
        el('span','',verbs[event.action]),' · @'+event.target+' · ',el('span','',roles[event.role]));
      history.append(line);
    }
    let busy=false;
    async function save(change,question) {
      if (busy || (question && !window.confirm(question))) return;
      busy=true;
      content.inert=true;
      notice(status,['正在保存…','Saving…']);
      try {
        const updated=await api(path,'POST',{revision,...change});
        draw(updated);
        notice(status,['名单已更新。','Member list updated.']);
      } catch(error) {
        if (Object.hasOwn(errors,error.message)) notice(status,errors[error.message]);
        else report(status,error);
      } finally {
        busy=false;
        content.inert=false;
        status.scrollIntoView({block:'nearest'});
      }
    }
    form.addEventListener('submit',e=>{
      e.preventDefault();
      const logins=names.value.trim().split(/[，,\s]+/).filter(Boolean);
      if (!logins.length || logins.length>limit-used) return notice(status,logins.length?errors['pilot-full']:errors['invalid-invite']);
      save({action:'invite',role:role.value,logins},role.value==='reviewer' ?
        tr('确认授权以下账号审核稿件？','Grant review access to these accounts?')+' '+logins.join(', ') : null);
    });
    for (const member of members) {
      const {id,login,status,role}=member;
      const item=el('li','flex flex-wrap items-center justify-between gap-3 py-4 border-b border-line');
      const details=row(el('strong','break-all','@'+login),el('span','text-sm',roles[role]),el('span','member-hint',states[status]));
      item.append(details);
      if (role!=='owner') {
        const actions=row();
        if(status!=='disabled'){
          const next=role==='member'?'reviewer':'member';
          const title=next==='reviewer'?['设为审核员','Make reviewer']:['撤销审核权','Remove review access'];
          actions.append(button(title,()=>save({action:'role',id,role:next},'@'+login+' · '+tr(...title)+'?'),'btn btn--secondary btn--sm'));
        }
        const action=status==='pending'?'cancel':status==='active'?'disable':'enable';
        actions.append(button(verbs[action],()=>save({action,id},tr(...verbs[action])+' @'+login+'?'),'link-go'));
        item.append(actions);
      }
      if (member.pending + member.published > 0) item.append(submissions(member));
      else if (member.pending===0) details.append(el('span','member-hint',['暂无投稿','No submissions']));
      list.append(item);
    }
    content.replaceChildren(form,list,history);
  }
  try { draw(await api(path)); } catch(error) { report(status,error); }
}

function submissions(member) {
  const panel=el('details','w-full min-w-0');
  const title=el('summary','cursor-pointer font-semibold text-brand-deep',[
    '查看投稿 · 待审核 '+member.pending+' · 已发布 '+member.published,
    'View submissions · '+member.pending+' pending · '+member.published+' published',
  ]);
  const cards=el('div','grid gap-4 mt-4');
  const note=message();
  const more=button(['加载更多','Load more'],load,'link-go');
  more.hidden=true;
  let offset=0, started=false;
  async function load(){
    more.hidden=true;
    notice(note,['正在读取投稿…','Loading submissions…']);
    try {
      const data=await api(path+'/'+member.id+'/projects?limit=10&offset='+offset);
      for(const project of data.projects) {
        const card=el('article','member-card grid gap-3 min-w-0');
        const open=link('',projectPage(project.id),'flex items-center gap-4 min-w-0');
        if(project.coverUrl) {
          const cover=image(project.coverUrl);
          cover.className='w-24 h-16 rounded-lg object-cover shrink-0';
          open.append(cover);
        }
        open.append(el('h3','font-bold break-words min-w-0',project.title));
        card.append(row(badge(project.status),link(['查看全文','Read submission'],projectPage(project.id),'link-go go')),
          open,el('p','member-hint break-words',project.summary));
        card.append(member.role==='owner' ? destinationLine(project,{published:project.status==='published'}) : groupEditor(project));
        cards.append(card);
      }
      offset=data.nextOffset;
      more.hidden=offset===null;
      notice(note,cards.children.length?'':['暂无投稿','No submissions']);
    } catch(error) { report(note,error); more.hidden=false; }
  }
  panel.ontoggle=()=>{
    if(panel.open && !started){ started=true; load(); }
  };
  panel.append(title,cards,note,more);
  return panel;
}
