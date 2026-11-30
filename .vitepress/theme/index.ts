import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import HomePage from './components/HomePage.vue'
import UmamiStats from './components/UmamiStats.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app, router }) {
    app.component('HomePage', HomePage)
    app.component('UmamiStats', UmamiStats)

    // Umami 会自动记录首次页面访问；这里补充 VitePress 客户端路由切换的 PV。
    if (typeof window !== 'undefined') {
      let previousUrl = window.location.pathname + window.location.search
      router.onAfterRouteChange = (to) => {
        const currentUrl = new URL(to, window.location.origin).pathname + new URL(to, window.location.origin).search
        if (currentUrl === previousUrl) return
        previousUrl = currentUrl

        // 等 Umami 脚本加载完成后再上报；脚本未加载时不影响阅读。
        window.setTimeout(() => {
          const umami = (window as any).umami
          if (umami?.track) {
            umami.track((props: any) => ({ ...props, url: currentUrl }))
          }
        }, 0)
      }
    }
  },
} satisfies Theme
