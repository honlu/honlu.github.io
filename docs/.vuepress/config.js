module.exports = {
    // SEO优化
    title: "空间",
    description: "Andelu的空间,记录学习的点点滴滴,分享技术的快乐.",
    head: [
        ['link', { rel: 'icon', href: '/assets/img/star.png' }],// 网页标签图标 
        ['meta', { name: 'author', content: 'Andelu,博客,技术,学习,分享' }],
        ['meta', { name: 'keywords', content: '前端,后端,Golang,AI' }],
    ],
    // 插件
    plugins: [
        ["vuepress-plugin-auto-sidebar", {
          nav: true
        }]
      ],
    // github.io部署
    base: '/',
    // 主题配置
    themeConfig: {
        // logo 
        logo: '/assets/img/logo.png',
        // 导航栏 控制
        navbar: true,// 默认为 true, 设置为 false 来禁用所有页面的导航栏
        // 自动生成目录
        // sidebar: 'auto',// 根据markdown文件目录生成侧边栏
        // 最后更新时间
        lastUpdated: 'Last Updated', // string |t boolean
        // 菜单栏
        nav: [
            { text: '首页', link: '/' },
            { text: '算法', link: '/algorithm/',
                items: [
                    { text: '代码随想录', link: '/algorithm/code_caprice/' },
                    { text: 'CodeTop', link: '/algorithm/code_top/' },
                    { text: '高频算法', link: '/algorithm/high_frequency/' }
                ]
             },
            { text: '笔记', link: '/notes/' },
            { text: '关于', link: '/about/' },
            { text: '拓展', 
                items:[
                    { text: 'Github', link: 'https://github.com/honlu'},
                ]
            },
        ]
    }

}