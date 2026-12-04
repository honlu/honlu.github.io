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
    ['script', { async: '', src: 'https://busuanzi.ibruce.info/busuanzi/2.3/busuanzi.pure.mini.js' }],
    ['script', {
      defer: '',
      src: 'https://cloud.umami.is/script.js',
      'data-website-id': '32fbc252-558e-4eaa-8000-68d32950a3b0',
      'data-auto-track': 'true',
    }],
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
          { text: '论文精读', link: '/blog/papers/' },
          { text: '职业', link: '/blog/career/' },
          { text: '观点', link: '/blog/perspective/' },
          { text: '生活', link: '/blog/life/' },
        ],
      },
      { text: '自述', link: '/about' },
    ],

    sidebar: {
      '/notes/algorithms/': [
        {
          text: 'Algorithms',
          items: [
            { text: '总览与刷题路径', link: '/notes/algorithms/' },
          ],
        },
        {
          text: 'Labuladong 框架',
          collapsed: true,
          items: [
            { text: '框架总览', link: '/notes/algorithms/labuladong/' },
            { text: '刷题框架思维', link: '/notes/algorithms/labuladong/framework' },
            { text: '动态规划套路', link: '/notes/algorithms/labuladong/dynamic-programming' },
            { text: '回溯算法套路', link: '/notes/algorithms/labuladong/backtrack' },
            { text: 'BFS 算法套路', link: '/notes/algorithms/labuladong/bfs' },
            { text: '双指针技巧', link: '/notes/algorithms/labuladong/two-pointers' },
            { text: '二分搜索框架', link: '/notes/algorithms/labuladong/binary-search' },
            { text: '滑动窗口框架', link: '/notes/algorithms/labuladong/sliding-window' },
          ],
        },
        {
          text: 'Hot100 专题',
          collapsed: false,
          items: [
            { text: '专题总览', link: '/notes/algorithms/hot100/' },
            { text: '数组与字符串', link: '/notes/algorithms/hot100/01-hash-sliding-window' },
            { text: '双指针', link: '/notes/algorithms/hot100/02-two-pointers' },
            { text: '链表', link: '/notes/algorithms/hot100/07-linked-list' },
            { text: '二叉树', link: '/notes/algorithms/hot100/08-binary-tree' },
            { text: '图论/DP/技巧', link: '/notes/algorithms/hot100/09-graph-dp2-misc' },
            { text: '回溯', link: '/notes/algorithms/hot100/10-backtrack' },
            { text: '二分/数组/矩阵', link: '/notes/algorithms/hot100/11-binary-array-matrix' },
            { text: '栈/堆/贪心', link: '/notes/algorithms/hot100/12-stack-heap-greedy' },
            { text: '动态规划', link: '/notes/algorithms/hot100/15-dp' },
          ],
        },
        {
          text: '代码随想录',
          collapsed: true,
          items: [
            { text: '专题概览', link: '/notes/algorithms/code-carl/' },
            { text: '精选题解', link: '/notes/algorithms/code-carl/selected' },
          ],
        },
        {
          text: '手写基础',
          collapsed: true,
          items: [
            { text: '十大排序', link: '/notes/algorithms/datastruct/sort' },
            { text: 'LRU 缓存', link: '/notes/algorithms/datastruct/lru' },
          ],
        },
        {
          text: '面试',
          collapsed: true,
          items: [
            { text: '面试题单', link: '/notes/algorithms/interview/' },
            { text: '面试方法论', link: '/notes/algorithms/interview/methodology' },
          ],
        },
      ],
      '/notes/golang/': [
        {
          text: 'Golang',
          items: [
            { text: 'Go 总览', link: '/notes/golang/' },
          ],
        },
        {
          text: '面试题集',
          collapsed: false,
          items: [
            { text: '基础语法(上)', link: '/notes/golang/go-interview/syntax-1' },
            { text: '基础语法(下)', link: '/notes/golang/go-interview/syntax-2' },
            { text: '数据类型', link: '/notes/golang/go-interview/types' },
            { text: '基础应用', link: '/notes/golang/go-interview/usage' },
            { text: '并发', link: '/notes/golang/go-interview/concurrency' },
            { text: 'sync 包', link: '/notes/golang/go-interview/sync' },
            { text: 'GC', link: '/notes/golang/go-interview/gc' },
            { text: '实现原理', link: '/notes/golang/go-interview/internals' },
            { text: '代码输出题', link: '/notes/golang/go-interview/code-output' },
          ],
        },
        {
          text: '工程实战',
          collapsed: false,
          items: [
            { text: '错误处理', link: '/notes/golang/practical/error-handling' },
            { text: 'Context', link: '/notes/golang/practical/context' },
            { text: '并发同步', link: '/notes/golang/practical/concurrency' },
            { text: '性能优化', link: '/notes/golang/practical/performance' },
          ],
        },
      ],
      '/notes/database/': [
        {
          text: 'Database',
          items: [
            { text: 'DB 概览', link: '/notes/database/' },
            { text: 'MySQL 基础/锁/事务', link: '/notes/database/mysql/fundamentals' },
            { text: 'MySQL 索引18问', link: '/notes/database/mysql/index-18' },
            { text: 'MySQL 常问', link: '/notes/database/mysql/qa' },
            { text: 'Redis 面试题', link: '/notes/database/redis/redis' },
          ],
        },
      ],
      '/notes/network/': [
        {
          text: 'Network',
          items: [
            { text: 'Network 概览', link: '/notes/network/' },
            { text: '网络面试题(上)', link: '/notes/network/network-interview/network-1' },
            { text: '网络面试题(下)', link: '/notes/network/network-interview/network-2' },
            { text: '网络总结(小林coding)', link: '/notes/network/network-interview/summary' },
          ],
        },
      ],
      '/notes/os/': [
        {
          text: 'OS',
          items: [
            { text: 'OS 概览', link: '/notes/os/' },
            { text: '进程与线程', link: '/notes/os/process' },
            { text: '操作系统面试题', link: '/notes/os/os-interview/os' },
          ],
        },
      ],
      '/notes/system-design/': [
        {
          text: 'System Design',
          items: [
            { text: 'System Design 概览', link: '/notes/system-design/' },
            { text: 'Go 全栈架构实践', link: '/notes/system-design/go-fullstack-architecture' },
            { text: '系统架构设计师备考', link: '/notes/system-design/arch-exam-prep' },
          ],
        },
      ],
      '/notes/ai/': [
        {
          text: 'AI / ML',
          items: [
            { text: 'AI 概览', link: '/notes/ai/' },
          ],
        },
        {
          text: 'LLM 应用工程',
          collapsed: false,
          items: [
            { text: 'RAG 从入门到生产', link: '/notes/ai/rag' },
            { text: 'Prompt Engineering 实战', link: '/notes/ai/prompt-engineering' },
            { text: 'Function Calling 与 Agent', link: '/notes/ai/function-calling' },
            { text: 'LoRA 微调实战', link: '/notes/ai/lora-finetuning' },
            { text: '模型量化与推理加速', link: '/notes/ai/quantization-inference' },
            { text: '本地 LLM 服务搭建', link: '/notes/ai/local-llm-service' },
            { text: 'LLM 应用评估体系', link: '/notes/ai/llm-evaluation' },
            { text: 'Transformer 架构精讲', link: '/notes/ai/transformer' },
          ],
        },
        {
          text: '具身智能',
          collapsed: false,
          items: [
            { text: '具身智能与 VLN/VLA 入门', link: '/notes/ai/embodied-ai-foundations' },
            { text: 'VLA 与机器人学习实战', link: '/notes/ai/vla-robot-learning' },
            { text: 'Diffusion Policy与World Model', link: '/notes/ai/diffusion-policy-world-model' },
            { text: '机器人仿真与评估', link: '/notes/ai/robot-simulation-evaluation' },
          ],
        },
        {
          text: '多模态模型',
          collapsed: false,
          items: [
            { text: '多模态与 VLM 入门', link: '/notes/ai/vlm-foundations' },
            { text: '多模态模型选型实战', link: '/notes/ai/vlm-in-practice' },
            { text: '多模态 RAG', link: '/notes/ai/multimodal-rag' },
            { text: '多模态 Agent', link: '/notes/ai/multimodal-agent' },
          ],
        },
        {
          text: '语音链路',
          collapsed: false,
          items: [
            { text: 'ASR 语音识别', link: '/notes/ai/asr' },
            { text: 'TTS 语音合成', link: '/notes/ai/tts' },
            { text: '语音交互流水线', link: '/notes/ai/voice-pipeline' },
            { text: '端到端语音大模型', link: '/notes/ai/speech-llm' },
          ],
        },
      ],
      '/blog/': [
        {
          text: 'Blog',
          items: [
            { text: 'Blog 总览', link: '/blog/' },
          ],
        },
        {
          text: '论文精读',
          collapsed: false,
          items: [
            { text: '精读总览与阅读方法', link: '/blog/papers/' },
            { text: 'DPR：稠密段落检索', link: '/blog/papers/dpr-dense-passage-retrieval' },
            {
              text: 'Cordis：时空可组合性系列',
              collapsed: true,
              items: [
                { text: '上：核心概念', link: '/blog/papers/cordis-1-core-concepts' },
                { text: '中：生命周期', link: '/blog/papers/cordis-2-lifecycle' },
                { text: '下：工程落地', link: '/blog/papers/cordis-3-engineering' },
                { text: '番外：Go 迷你实现', link: '/blog/papers/cordis-4-go-mini' },
              ],
            },
          ],
        },
        {
          text: '技术',
          items: [
            { text: '技术总览', link: '/blog/tech/' },
          ],
        },
        {
          text: '职业成长',
          items: [
            { text: '职业成长总览', link: '/blog/career/' },
          ],
        },
        {
          text: '观点思考',
          items: [
            { text: '观点思考总览', link: '/blog/perspective/' },
          ],
        },
        {
          text: '生活平衡',
          items: [
            { text: '生活平衡总览', link: '/blog/life/' },
          ],
        },
      ],
    },

    outline: {
      level: [2, 4],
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
