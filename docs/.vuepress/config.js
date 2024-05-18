module.exports = {
    // SEO优化
    title: "Andelu的空间",
    description: "Andelu的空间,记录学习的点点滴滴,分享技术的快乐.",
    head: [
        ['link', { rel: 'icon', href: '/assets/img/star.png' }],// 网页标签图标 
        ['meta', { name: 'author', content: 'Andelu,博客,技术,学习,分享' }],
        ['meta', { name: 'keywords', content: '前端,后端,Golang,AI' }],
    ],
    // 主题配置
    themeConfig: {
        // logo 
        logo: '/assets/img/logo.png',
        // 导航栏 控制
        navbar: true,// 默认为 true, 设置为 false 来禁用所有页面的导航栏
        // 自动生成目录
        sidebar: 'auto',// 根据markdown文件目录生成侧边栏
        // 最后更新时间
        lastUpdated: 'Last Updated', // string | boolean
        // 菜单栏
        nav: [
            { text: '首页', link: '/' },
            { text: '关于', link: '/about/' },
            {// 下拉菜单
                text: 'Languages',
                items: [
                    {
                        text: 'Group1', items: [
                            { text: 'Home', link: '/' },
                            { text: 'About', link: '/about/' },
                        ]
                    },
                    {
                        text: 'Group2', items: [
                            { text: 'Home', link: '/' },
                            { text: 'About', link: '/about/' },
                        ]
                    }
                ]
            },
            { text: '拓展', link: 'https://www.zhihu.com/people/peng-le-30-55/posts' },
        ]
    }

}