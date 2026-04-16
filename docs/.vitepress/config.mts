import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'Andelu的空间',
  description: 'Andelu的空间,记录学习的点点滴滴,分享技术的快乐.',
  srcDir: '.',
  head: [
    ['link', { rel: 'icon', href: 'https://avatars.githubusercontent.com/u/28820135' }],
  ],
  themeConfig: {
    logo: 'https://avatars.githubusercontent.com/u/28820135',
    aside: {
      level: 2,
      label: '目录'
    },
    nav: [
      { text: '首页', link: '/' },
      {
        text: '笔记',
        link: '/notes/',
        activeMatch: '/notes/'
      },
      { text: '关于', link: '/about' }
    ],
    sidebar: {
      '/notes/': [
        {
          text: 'Algorithms',
          items: [
            { text: '代码随想录', link: '/notes/algorithms/code_caprice/' },
            { text: 'CodeTop', link: '/notes/algorithms/code_top/' },
            { text: '高频算法', link: '/notes/algorithms/high_frequency/' }
          ]
        },
        {
          text: 'Golang',
          items: [
            { text: 'Go笔记', link: '/notes/golang/' },
            { text: '并发', link: '/notes/golang/concurrency/' },
            { text: '高级', link: '/notes/golang/advanced/' },
            { text: 'runtime', link: '/notes/golang/runtime/' }
          ]
        },
        {
          text: 'Database',
          items: [
            { text: 'DB', link: '/notes/database/' }
          ]
        },
        {
          text: 'Network',
          items: [
            { text: 'Network', link: '/notes/network/' }
          ]
        },
        {
          text: 'OS',
          items: [
            { text: 'OS', link: '/notes/os/' }
          ]
        },
        {
          text: 'System Design',
          items: [
            { text: 'System Design', link: '/notes/system-design/' }
          ]
        }
      ]
    },
    search: {
      provider: 'local'
    }
  }
})
