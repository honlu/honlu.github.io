import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'Andelu的空间',
  description: 'Andelu的空间,记录学习的点点滴滴,分享技术的快乐.',
  srcDir: '.',
  head: [
    ['link', { rel: 'icon', href: '/assets/img/star.png' }],
  ],
  themeConfig: {
    logo: '/assets/img/logo.png',
    nav: [
      { text: '首页', link: '/' },
      {
        text: 'Posts',
        link: '/posts/',
        activeMatch: '/posts/'
      },
      {
        text: 'Docs',
        link: '/docs/',
        activeMatch: '/docs/'
      },
      { text: '关于', link: '/about' }
    ],
    sidebar: {
      '/posts/': [
        {
          text: '算法',
          items: [
            { text: '代码随想录', link: '/posts/code_caprice/' },
            { text: 'CodeTop', link: '/posts/code_top/' },
            { text: '高频算法', link: '/posts/high_frequency/' }
          ]
        }
      ],
      '/docs/': [
        {
          text: 'Go',
          items: [
            { text: 'Go笔记', link: '/docs/go/' },
            { text: '并发', link: '/docs/go/并发' },
            { text: '高级', link: '/docs/go/高级' },
            { text: 'runtime', link: '/docs/go/runtime' }
          ]
        },
        {
          text: '数据库',
          items: [
            { text: 'DB', link: '/docs/db/' }
          ]
        },
        {
          text: '网络',
          items: [
            { text: 'Network', link: '/docs/network/' }
          ]
        },
        {
          text: '操作系统',
          items: [
            { text: 'OS', link: '/docs/os/' }
          ]
        },
        {
          text: '系统设计',
          items: [
            { text: 'System Design', link: '/docs/system_design/' }
          ]
        }
      ]
    },
    search: {
      provider: 'local'
    }
  }
})