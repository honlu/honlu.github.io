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
    nav: [],
    sidebar: [],
    search: {
      provider: 'local'
    }
  }
})