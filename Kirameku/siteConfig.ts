// siteConfig.ts - 全站配置中心

export const siteConfig = {
  // 网站标题与博主信息
  title: "Eustomaの小站",
  url: "https://boke.hiromu.top",
  authorName: "Eustoma",
  bio: "蝴蝶振翅一万次，才能听见春天的骨响。",

  // 头像设置
  avatarUrl: "/images/head sculpture.jpg",

  // 背景设置
  useGradient: false,
  themeColors: ["#1b0f2b", "#6d28d9", "#a855f7", "#e9d5ff"],
  bgImages: [
    "/images/background.jpg",
  ],

  // 默认封面图
  defaultPostCover: "/images/background.jpg",

  // 照片墙预览图
  photoWallImage: "/images/background.jpg",

  // 云音乐配置（网易云音乐）
  // 填歌单 ID 则自动拉取整个歌单，填歌曲 ID 列表则只播放指定歌曲
  cloudMusicPlaylistId: "8008657701",  // 歌单 ID（优先）
  cloudMusicIds: [],                   // 歌曲 ID 列表（留空则只使用歌单）

  // 后端 API 地址（留空，开发通过 next.config.ts rewrites 代理，生产通过 Nginx 反代）
  apiBaseUrl: "",

  // 社交链接
  social: {
    github: "https://github.com/Xinghongia/Kirameku",
    gitee: "https://gitee.com/hongzyh",
    google: "mailto:guh982719@gmail.com",
    email: "your.email@example.com",
    qq: "123456789",
    wechat: "your_wechat_id",
  },

  // 站点信息
  buildDate: "2026-05-07T12:00:00",
  footerBadges: [
    { name: "Next.js 15", color: "text-sky-500" },
    { name: "React 19", color: "text-cyan-400" },
    { name: "Tailwind 4", color: "text-teal-400" },
  ],
  icpConfig: {
    name: "",
    link: "",
  },
  moeIcpConfig: {
    name: "",
    link: "",
  },

  // 分类标题
  chatterTitle: "留言",
  chatterDescription: "生活、技术、随想的碎片记录",
};
