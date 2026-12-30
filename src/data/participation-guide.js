// Copy for the guide only. Legacy /join/ redirects live in join.js.
export const introduction = {
  eyebrow: { zh: '07 · 参与指南', en: '07 · Get started' },
  title: { zh: '从一次观察开始', en: 'Start with an observation' },
  lead: {
    zh: '从感兴趣的物种找到项目，学一种观察方法，再把发现带回社区。想和大家一起动手？去活动页看看有哪些场次。',
    en: 'Find a project about a species you’re curious about, try its methods and share what you discover in the community. Want to learn alongside others? Check the event calendar.',
  },
};

export const example = {
  label: { zh: '项目示例 · BuzzCam', en: 'Field example · BuzzCam' },
  title: { zh: '光听声音，能认出熊蜂吗？', en: 'Can you recognise a bumblebee by sound?' },
  image: 'case-buzzcam',
  alt: { zh: '一只停在木板上的橙色熊蜂', en: 'An orange bumblebee resting on a wooden rail' },
  steps: [
    {
      title: { zh: '看看别人怎么观察', en: 'See how others do it' },
      body: {
        zh: '在「项目」里按物种或地区找案例。比如 BuzzCam 团队把看到熊蜂的时间和录音对上，再对照当时的温度和湿度。',
        en: 'Browse Projects by species or region. For example, the BuzzCam team matched bee sightings with recordings and checked the temperature and humidity at the time.',
      },
    },
    {
      title: { zh: '把疑问带到社区', en: 'Ask the community' },
      body: {
        zh: '在「社区」关注「昆虫与传粉」，发帖问问大家“有风时怎么录清蜂鸣？”也可以回复别人的帖子，聊聊你试过的方法。',
        en: 'Follow Insects & pollination in Community. Describe what you saw and ask, “How do you record bees on a windy day?” Reply to other observers and compare notes.',
      },
    },
    {
      title: { zh: '选个方法，自己试一次', en: 'Try a method yourself' },
      body: {
        zh: '用手机在同一片花丛迎风、背风各录一次，听听有什么不同。想长期观测，可以在「硬件」挑传感器，在「文档」查研究方法。',
        en: 'Record the same flowers twice on your phone, once facing the wind and once sheltered from it. Compare the sound. For longer studies, explore sensors in Hardware and research methods in Docs.',
      },
    },
    {
      title: { zh: '分享结果，让别人接着试', en: 'Share what others can build on' },
      body: {
        zh: '把照片、录音方法和两次观察的差别整理成图文，投到社区。再去「应用」看看研究人员怎样用观测记录训练模型，识别熊蜂的振翅声。',
        en: 'Share your photos, method and the differences you noticed in a community post. In Applications, see how researchers use paired observations and recordings to train a model to recognise wingbeats.',
      },
    },
  ],
};

export function participationPaths(members) {
  return [
    {
      icon: 'forum', href: '/network/', cta: 'join_community',
      title: { zh: '在社区交流和投稿', en: 'Share with the community' },
      body: members ? {
        zh: '在讨论区发帖提问。受邀用户用 GitHub 登录后，点「提交项目」选择投稿去向。图文投稿无需建仓库，审核通过后会展示在社区和个人主页。',
        en: 'Ask questions in the forum. Invited members can sign in with GitHub and choose “Submit project”. You can share text and photos without a repository. Approved work appears in Community and on your profile.',
      } : {
        zh: '在讨论区发帖或回复，也可以点「写博客」整理图文。确认发布后，内容会在 GitHub Discussions 公开。',
        en: 'Join a forum conversation or choose “Write” to share a story with photos. Confirm your post on GitHub Discussions to make it public.',
      },
      link: { zh: '前往社区', en: 'Go to Community' },
    },
    {
      icon: 'events', href: '/news/#calendar', cta: 'join_events',
      title: { zh: '和大家一起参加活动', en: 'Join an event' },
      body: {
        zh: '在活动日历里选一场感兴趣的活动，打开详情查看参与方式。错过了现场，也可以在历史活动里看回放、跟着教程动手，再回社区分享成果。',
        en: 'Choose a date in the calendar and open an event for details on how to join. Missed it? Watch a recording or follow a tutorial in Past events, then share what you made with the community.',
      },
      link: { zh: '查看活动日历', en: 'View event calendar' },
    },
  ];
}
