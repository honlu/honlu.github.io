import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: 'zh-CN',
  dir: 'ltr',
  title: 'Andelu的空间',
  description: 'Andelu的空间,记录学习的点点滴滴,分享技术的快乐.',
  base: '/',
  cleanUrls: false,
  lastUpdated: true,

  head: [
    ['link', { rel: 'icon', type: 'image/png', href: '/favicon.png' }],
    ['meta', { name: 'author', content: 'Andelu' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:title', content: 'Andelu的空间' }],
    ['meta', { property: 'og:description', content: 'Andelu的空间,记录学习的点点滴滴,分享技术的快乐.' }],
    ['meta', { property: 'og:image', content: 'https://avatars.githubusercontent.com/u/28820135' }],
    ['meta', { name: 'twitter:card', content: 'summary' }],
    ['meta', { name: 'twitter:title', content: 'Andelu的空间' }],
    ['meta', { name: 'twitter:description', content: 'Andelu的空间,记录学习的点点滴滴,分享技术的快乐.' }],
  ],

  themeConfig: {
    logo: 'https://avatars.githubusercontent.com/u/28820135',

    nav: [
      { text: '首页', link: '/' },
      {
        text: '笔记',
        activeMatch: '/notes/',
        items: [
          { text: 'Algorithms', link: '/notes/algorithms/' },
          { text: 'Golang', link: '/notes/golang/' },
          { text: 'Database', link: '/notes/database/' },
          { text: 'Network', link: '/notes/network/' },
          { text: 'OS', link: '/notes/os/' },
          { text: 'System Design', link: '/notes/system-design/' },
          { text: 'AI / ML', link: '/notes/ai/' },
        ],
      },
      {
        text: 'Blog',
        activeMatch: '/blog/',
        items: [
          { text: '技术', link: '/blog/tech/' },
          { text: '职业', link: '/blog/career/' },
          { text: '观点', link: '/blog/perspective/' },
          { text: '生活', link: '/blog/life/' },
        ],
      },
      { text: '自述', link: '/about' },
    ],

    sidebar: {
      '/notes/': [
        {
          text: 'Algorithms',
          items: [
            { text: '总览与刷题路径', link: '/notes/algorithms/' },
            { text: 'Labuladong 框架', link: '/notes/algorithms/labuladong/' },
            { text: 'Hot100 专题', link: '/notes/algorithms/hot100/' },
            { text: 'Hot100 数组字符串', link: '/notes/algorithms/hot100/01-hash-sliding-window' },
            { text: 'Hot100 双指针', link: '/notes/algorithms/hot100/02-two-pointers' },
            { text: 'Hot100 链表', link: '/notes/algorithms/hot100/07-linked-list' },
            { text: 'Hot100 二叉树', link: '/notes/algorithms/hot100/08-binary-tree' },
            { text: 'Hot100 回溯', link: '/notes/algorithms/hot100/10-backtrack' },
            { text: 'Hot100 栈堆贪心', link: '/notes/algorithms/hot100/12-stack-heap-greedy' },
            { text: 'Hot100 二分数组矩阵', link: '/notes/algorithms/hot100/11-binary-array-matrix' },
            { text: 'Hot100 图论DP技巧', link: '/notes/algorithms/hot100/09-graph-dp2-misc' },
            { text: 'Hot100 动态规划', link: '/notes/algorithms/hot100/15-dp' },
            { text: '代码随想录专题', link: '/notes/algorithms/code-carl/' },
            { text: '代码随想录精选', link: '/notes/algorithms/code-carl/selected' },
            { text: '十大排序', link: '/notes/algorithms/datastruct/sort' },
            { text: 'LRU 缓存', link: '/notes/algorithms/datastruct/lru' },
            { text: '面试题单', link: '/notes/algorithms/interview/' },
            { text: '面试方法论', link: '/notes/algorithms/interview/methodology' },
          ],
        },
        {
          text: 'Golang',
          items: [
            { text: 'Go 总览', link: '/notes/golang/' },
            { text: '基础语法(上)', link: '/notes/golang/go-interview/syntax-1' },
            { text: '基础语法(下)', link: '/notes/golang/go-interview/syntax-2' },
            { text: '并发', link: '/notes/golang/go-interview/concurrency' },
            { text: 'sync 包', link: '/notes/golang/go-interview/sync' },
            { text: 'GC', link: '/notes/golang/go-interview/gc' },
            { text: '实现原理', link: '/notes/golang/go-interview/internals' },
            { text: '代码输出题', link: '/notes/golang/go-interview/code-output' },
            { text: '实战:错误处理', link: '/notes/golang/practical/error-handling' },
            { text: '实战:Context', link: '/notes/golang/practical/context' },
            { text: '实战:并发同步', link: '/notes/golang/practical/concurrency' },
            { text: '实战:性能优化', link: '/notes/golang/practical/performance' },
          ],
        },
        {
          text: 'Database',
          items: [
            { text: 'DB 概览', link: '/notes/database/' },
            { text: 'MySQL', link: '/notes/database/mysql/' },
            { text: 'Redis', link: '/notes/database/redis/' },
          ],
        },
        {
          text: 'Network',
          items: [
            { text: 'Network 概览', link: '/notes/network/' },
            { text: '网络面试题', link: '/notes/network/network-interview/' },
          ],
        },
        {
          text: 'OS',
          items: [
            { text: 'OS 概览', link: '/notes/os/' },
            { text: '进程与线程', link: '/notes/os/process' },
            { text: '操作系统面试题', link: '/notes/os/os-interview/' },
          ],
        },
        {
          text: 'System Design',
          items: [
            { text: 'System Design', link: '/notes/system-design/' },
            { text: '系统架构设计师备考助手', link: '/notes/system-design/arch-exam-prep' },
          ],
        },
        {
          text: 'AI / ML',
          items: [
            { text: '概览', link: '/notes/ai/' },
            { text: 'RAG 从入门到生产', link: '/notes/ai/rag' },
            { text: 'Prompt Engineering 实战', link: '/notes/ai/prompt-engineering' },
            { text: 'Function Calling 与 Agent', link: '/notes/ai/function-calling' },
            { text: 'LoRA 微调实战', link: '/notes/ai/lora-finetuning' },
            { text: '模型量化与推理加速', link: '/notes/ai/quantization-inference' },
            { text: '本地 LLM 服务搭建', link: '/notes/ai/local-llm-service' },
            { text: 'LLM 应用评估体系', link: '/notes/ai/llm-evaluation' },
            { text: 'Transformer 架构精讲', link: '/notes/ai/transformer' },
            { text: 'ASR 语音识别选型', link: '/notes/ai/asr' },
            { text: 'TTS 语音合成选型', link: '/notes/ai/tts' },
            { text: '语音交互流水线实战', link: '/notes/ai/voice-pipeline' },
            { text: '端到端语音大模型', link: '/notes/ai/speech-llm' },
          ],
        },
      ],
      '/blog/': [
        {
          text: 'Blog',
          items: [
            { text: '全部文章', link: '/blog/' },
            { text: '技术', link: '/blog/tech/' },
            { text: 'Go全栈项目复盘', link: '/blog/tech/go-fullstack-retrospective' },
            { text: '职业', link: '/blog/career/' },
            { text: '观点', link: '/blog/perspective/' },
            { text: '生活', link: '/blog/life/' },
          ],
        },
      ],
    },

    outline: {
      level: 2,
      label: '本页目录',
    },

    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索',
            buttonAriaLabel: '搜索文档',
          },
          modal: {
            noResultsText: '没有找到相关结果',
            resetButtonTitle: '清除搜索条件',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭',
            },
          },
        },
      },
    },

    docFooter: {
      prev: '上一页',
      next: '下一页',
    },

    lastUpdated: {
      text: '最后更新于',
      formatOptions: {
        dateStyle: 'short',
        timeStyle: 'medium',
      },
    },

    editLink: {
      pattern: 'https://github.com/honlu/honlu.github.io/edit/master/:path',
      text: '在 GitHub 上编辑此页',
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/honlu' },
    ],

    footer: {
      message: '基于 MIT 许可发布',
      copyright: 'Copyright © 2026 Andelu',
    },

    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '菜单',
    darkModeSwitchLabel: '主题切换',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
  },
})