<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'

interface NoteDomain {
  index: string
  title: string
  subtitle: string
  link: string
  badge: string
}

interface ProjectItem {
  name: string
  description: string
  tags: string[]
  category: 'go' | 'fullstack' | 'ai'
  stars?: number
  updated: string
  href: string
  featured?: boolean
}

interface ContributionItem {
  repo: string
  description: string
  prLabel: string
  prSummary: string
  upstreamStars: string
  mergedAt: string
  href: string
}

const stackGroups = [
  {
    label: '语言与前端',
    items: ['Golang', 'Python', 'TypeScript', 'Vue'],
  },
  {
    label: '存储引擎',
    items: ['MySQL', 'Redis', 'TiDB'],
  },
  {
    label: '消息与数据',
    items: ['Kafka', 'Presto', 'Spark'],
  },
  {
    label: '云原生基建',
    items: ['Docker', 'Kubernetes', 'GitHub Actions'],
  },
]

const noteDomains: NoteDomain[] = [
  {
    index: '01',
    title: 'Golang',
    subtitle: '并发模型、Runtime 调度、GC 与高频面试原理',
    link: '/notes/golang/',
    badge: '主力语言',
  },
  {
    index: '02',
    title: 'System Design',
    subtitle: '架构决策方法、分布式设计及软考系统架构师备考',
    link: '/notes/system-design/',
    badge: '重点沉淀',
  },
  {
    index: '03',
    title: 'Database',
    subtitle: 'MySQL 索引事务与调优、Redis 数据结构与高可用',
    link: '/notes/database/',
    badge: '存储核心',
  },
  {
    index: '04',
    title: 'Algorithms',
    subtitle: 'Labuladong 框架、代码随想录与 CodeTop 高频题解',
    link: '/notes/algorithms/',
    badge: '算法训练',
  },
  {
    index: '05',
    title: 'OS & Network',
    subtitle: '进程线程、内存管理、TCP/IP 与网络编程基础',
    link: '/notes/os/',
    badge: '底层内功',
  },
  {
    index: '06',
    title: 'AI / ML',
    subtitle: 'Agent 工作流、ASR 语音识别选型与工程效率实践',
    link: '/notes/ai/',
    badge: '前沿探索',
  },
]

const projects: ProjectItem[] = [
  {
    name: 'go-dev-hub',
    description: 'DevHub 统一平台——把个人博客与技术题库融合进同一个产品，实践 Vue + Go 全栈工程化。',
    tags: ['Vue', 'Go', '全栈'],
    category: 'fullstack',
    updated: '2026.11',
    href: 'https://github.com/honlu/go-dev-hub',
    featured: true,
  },
  {
    name: 'Go-Interview',
    description: '长期维护的 Go 后端面试与核心原理笔记，涵盖并发、Runtime、MySQL、Redis、网络与 OS。',
    tags: ['Go', '后端体系'],
    category: 'go',
    stars: 72,
    updated: '长期维护',
    href: 'https://github.com/honlu/Go-Interview',
    featured: true,
  },
  {
    name: 'one-per-investing',
    description: '面向程序员的量化与投资分析工具集，同时提供 Python 数据分析与 Go 高性能两套实现。',
    tags: ['Python', 'Go'],
    category: 'fullstack',
    updated: '2026.11',
    href: 'https://github.com/honlu/one-per-investing',
  },
  {
    name: 'claude-code-go',
    description: '参考 TypeScript 版 Claude Code，使用 Go 从零构建的命令行 AI 编程助手。',
    tags: ['Go', 'AI Agent'],
    category: 'ai',
    stars: 5,
    updated: '2026.04',
    href: 'https://github.com/honlu/claude-code-go',
  },
  {
    name: 'arch-exam-prep',
    description: '软考高级「系统架构设计师」备考 Skill，结构化梳理知识域、案例分析与论文答题框架。',
    tags: ['Skill', '系统架构'],
    category: 'ai',
    stars: 12,
    updated: '2026.02',
    href: 'https://github.com/honlu/arch-exam-prep',
  },
  {
    name: 'GoDailyCode',
    description: 'Go 版代码随想录，系统整理设计模式、数据结构与高频算法题的 Go 语言实现。',
    tags: ['Go', '算法'],
    category: 'go',
    stars: 5,
    updated: '2026.08',
    href: 'https://github.com/honlu/GoDailyCode',
  },
]

const filters = [
  { key: 'all', label: '全部项目' },
  { key: 'go', label: 'Go 工程' },
  { key: 'fullstack', label: '全栈 / Python' },
  { key: 'ai', label: 'AI / Skill' },
] as const

const contributions: ContributionItem[] = [
  {
    repo: 'yetone/magpie',
    description: '把多模型与 Agent 统一在菜单栏的桌面端工具，支持 Codex、Claude Code 等。',
    prLabel: 'PR #1197 · Merged',
    prSummary: 'Kimi 适配：将被拒绝的采样参数自动改写为可接受的值',
    upstreamStars: '36.8k',
    mergedAt: '2026.10',
    href: 'https://github.com/yetone/magpie/pull/1197',
  },
  {
    repo: 'datawhalechina/llm-universe',
    description: '面向开发者的开源大模型应用开发教程。',
    prLabel: 'PR #73 · Merged',
    prSummary: '补充 C1 阿里云首次登录失败解决方案并完善环境配置 Shell 指令展示',
    upstreamStars: '14.3k',
    mergedAt: '2024.04',
    href: 'https://github.com/datawhalechina/llm-universe/pull/73',
  },
]

type FilterKey = (typeof filters)[number]['key']
const activeFilter = ref<FilterKey>('all')

const filteredProjects = computed(() => {
  const list =
    activeFilter.value === 'all'
      ? projects
      : projects.filter((p) => p.category === activeFilter.value)
  return [...list].sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0))
})
</script>

<template>
  <div class="andelu-home">
    <!-- Hero Bento -->
    <section class="hero-bento">
      <div class="hero-main card-surface">
        <div class="status-pill">
          <span class="status-dot" aria-hidden="true" />
          <span>2026 · 全栈工程师（偏后端）</span>
        </div>

        <h1 class="hero-title">
          你好，我是 <span class="hero-accent">Andelu</span>。<br />
          把想法做成产品，<br />
          也持续打磨系统背后的技术。
        </h1>

        <p class="hero-desc">
          专注内容分销、增长与版权交易平台的后端服务开发；工作之外用 Go、Python 与 AI Agent 工具把脑海里的想法落地为可用的产品，并在这里沉淀结构化的技术笔记。
        </p>

        <div class="hero-actions">
          <a class="btn-primary" :href="withBase('/notes/')">
            <span>浏览知识库</span>
            <span aria-hidden="true">→</span>
          </a>
          <a class="btn-secondary" :href="withBase('/about')">关于我</a>
          <a
            class="btn-ghost"
            href="https://github.com/honlu"
            target="_blank"
            rel="noreferrer"
          >
            GitHub @honlu ↗
          </a>
        </div>
      </div>

      <aside class="hero-profile card-surface">
        <div class="profile-header">
          <img
            class="profile-avatar"
            src="https://avatars.githubusercontent.com/u/28820135"
            alt="Andelu avatar"
            width="56"
            height="56"
          />
          <div class="profile-meta">
            <div class="profile-name">Andelu</div>
            <div class="profile-handle">github.com/honlu</div>
          </div>
          <span class="profile-badge">BUILD &amp; LEARN</span>
        </div>

        <div class="profile-terminal">
          <div class="terminal-bar">
            <span class="dot" />
            <span class="dot" />
            <span class="dot" />
            <span class="terminal-title">andelu.profile.toml</span>
          </div>
          <dl class="spec-list">
            <div class="spec-row">
              <dt>role</dt>
              <dd>Backend-focused Fullstack</dd>
            </div>
            <div class="spec-row">
              <dt>domain</dt>
              <dd>内容分销 · 增长 · 版权交易</dd>
            </div>
            <div class="spec-row">
              <dt>focus</dt>
              <dd>DevHub · 系统架构师 · AI Agent</dd>
            </div>
            <div class="spec-row">
              <dt>motto</dt>
              <dd>不追求更新频率，只求沉淀质量</dd>
            </div>
          </dl>
        </div>

        <div class="profile-quick-links">
          <a :href="withBase('/notes/system-design/arch-exam-prep')" class="quick-link">
            <span class="quick-kicker">备考中</span>
            <span class="quick-text">系统架构设计师助手 ↗</span>
          </a>
          <a :href="withBase('/blog/')" class="quick-link">
            <span class="quick-kicker">随笔</span>
            <span class="quick-text">技术与思考 Blog ↗</span>
          </a>
        </div>
      </aside>
    </section>

    <!-- Section 1: Now & Engineering Matrix (Bento Grid) -->
    <section class="home-section">
      <div class="section-head">
        <div>
          <span class="section-kicker">NOW &amp; CAPABILITIES</span>
          <h2>最近在做与技术版图</h2>
        </div>
        <span class="section-sub">从产品落地到系统底层</span>
      </div>

      <div class="bento-grid">
        <a
          class="bento-card bento-span-7 card-surface card-interactive"
          href="https://github.com/honlu/go-dev-hub"
          target="_blank"
          rel="noreferrer"
        >
          <div class="bento-top">
            <span class="bento-tag">ACTIVE PRODUCT · 2026.11</span>
            <span class="bento-arrow">↗</span>
          </div>
          <h3>DevHub (go-dev-hub)</h3>
          <p>
            把博客与刷题题库放进同一个产品，从前端交互到 Go 后端服务完整闭环，持续打磨自己的全栈工程实践。
          </p>
          <div class="chip-row">
            <span class="chip">Vue</span>
            <span class="chip">Golang</span>
            <span class="chip">全栈产品</span>
          </div>
        </a>

        <a
          class="bento-card bento-span-5 card-surface card-interactive"
          :href="withBase('/notes/system-design/arch-exam-prep')"
        >
          <div class="bento-top">
            <span class="bento-tag">DEEP LEARNING</span>
            <span class="bento-arrow">→</span>
          </div>
          <h3>系统架构与工程决策</h3>
          <p>
            备考软考高级「系统架构设计师」，将零散的架构经验体系化，沉淀可复用的设计框架与备考助手。
          </p>
          <div class="chip-row">
            <span class="chip">架构设计</span>
            <span class="chip">高可用</span>
            <span class="chip">备考笔记</span>
          </div>
        </a>

        <a
          class="bento-card bento-span-5 card-surface card-interactive"
          :href="withBase('/notes/ai/')"
        >
          <div class="bento-top">
            <span class="bento-tag">EXPLORATION</span>
            <span class="bento-arrow">→</span>
          </div>
          <h3>AI 与开发工作流</h3>
          <p>
            用 Go 复刻编程 Agent（claude-code-go），调研 ASR 等 AI 能力选型，让 AI 真正融入日常研发效率闭环。
          </p>
          <div class="chip-row">
            <span class="chip">AI Agent</span>
            <span class="chip">CLI 工具</span>
            <span class="chip">工程提效</span>
          </div>
        </a>

        <div class="bento-card bento-span-7 card-surface stack-card">
          <div class="bento-top">
            <span class="bento-tag">ENGINEERING STACK</span>
            <span class="stack-hint">日常主力技术栈</span>
          </div>
          <div class="stack-groups">
            <div v-for="group in stackGroups" :key="group.label" class="stack-group">
              <span class="stack-label">{{ group.label }}</span>
              <div class="stack-pills">
                <span v-for="item in group.items" :key="item" class="stack-pill">
                  {{ item }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Section 2: Knowledge Base -->
    <section class="home-section">
      <div class="section-head">
        <div>
          <span class="section-kicker">KNOWLEDGE BASE</span>
          <h2>知识库入口</h2>
        </div>
        <a class="section-more" :href="withBase('/notes/')">查看全部笔记 →</a>
      </div>

      <div class="notes-grid">
        <a
          v-for="item in noteDomains"
          :key="item.index"
          class="note-card card-surface card-interactive"
          :href="withBase(item.link)"
        >
          <div class="note-card-head">
            <span class="note-index">{{ item.index }}</span>
            <span class="note-badge">{{ item.badge }}</span>
          </div>
          <h3>{{ item.title }}</h3>
          <p>{{ item.subtitle }}</p>
        </a>
      </div>
    </section>

    <!-- Section 3: Selected Work -->
    <section class="home-section">
      <div class="section-head section-head-wrap">
        <div>
          <span class="section-kicker">SELECTED WORK</span>
          <h2>公开项目</h2>
        </div>

        <div class="filter-tabs" role="tablist" aria-label="项目分类筛选">
          <button
            v-for="f in filters"
            :key="f.key"
            type="button"
            class="filter-tab"
            :class="{ active: activeFilter === f.key }"
            @click="activeFilter = f.key"
          >
            {{ f.label }}
          </button>
        </div>
      </div>

      <div class="projects-grid">
        <a
          v-for="project in filteredProjects"
          :key="project.name"
          class="project-card card-surface card-interactive"
          :class="{ 'is-featured': project.featured }"
          :href="project.href"
          target="_blank"
          rel="noreferrer"
        >
          <div class="project-top">
            <div class="project-tags">
              <span v-for="tag in project.tags" :key="tag" class="project-tag">
                {{ tag }}
              </span>
            </div>
            <span v-if="project.stars" class="project-stars" :title="`${project.stars} Stars`">
              <svg class="star-icon" viewBox="0 0 16 16" aria-hidden="true">
                <path
                  d="M8 1.25l2.06 4.18 4.61.67-3.33 3.25.79 4.59L8 11.77l-4.13 2.17.79-4.59L1.33 6.1l4.61-.67L8 1.25z"
                />
              </svg>
              <span>{{ project.stars }}</span>
            </span>
          </div>

          <h3>{{ project.name }}</h3>
          <p>{{ project.description }}</p>

          <div class="project-foot">
            <span class="project-date">更新 · {{ project.updated }}</span>
            <span class="project-link">GitHub ↗</span>
          </div>
        </a>
      </div>

      <div class="contrib-block">
        <div class="contrib-head">
          <span class="contrib-title">开源贡献 · Contributor</span>
          <span class="contrib-sub">向社区上游仓库提交并合并的 PR</span>
        </div>

        <div class="contrib-grid">
          <a
            v-for="item in contributions"
            :key="item.repo"
            class="contrib-card card-surface card-interactive"
            :href="item.href"
            target="_blank"
            rel="noreferrer"
          >
            <div class="project-top">
              <div class="project-tags">
                <span class="contrib-badge">Contributor</span>
                <span class="pr-badge">{{ item.prLabel }}</span>
              </div>
              <span class="project-stars" :title="`上游仓库 ${item.upstreamStars} Stars`">
                <svg class="star-icon" viewBox="0 0 16 16" aria-hidden="true">
                  <path
                    d="M8 1.25l2.06 4.18 4.61.67-3.33 3.25.79 4.59L8 11.77l-4.13 2.17.79-4.59L1.33 6.1l4.61-.67L8 1.25z"
                  />
                </svg>
                <span>{{ item.upstreamStars }}</span>
              </span>
            </div>

            <h3>{{ item.repo }}</h3>
            <p class="contrib-pr">{{ item.prSummary }}</p>
            <p class="contrib-desc">{{ item.description }}</p>

            <div class="project-foot">
              <span class="project-date">Merged · {{ item.mergedAt }}</span>
              <span class="project-link">查看 PR ↗</span>
            </div>
          </a>
        </div>
      </div>
    </section>

    <!-- Section 4: Editorial Closing -->
    <section class="home-closing card-surface">
      <div class="closing-copy">
        <span class="section-kicker">COLOPHON &amp; CONNECT</span>
        <h2>保持好奇，保持输出</h2>
        <p>
          本站基于 VitePress 构建并部署于 GitHub Pages。如果你对后端架构、Go 工程实践或 AI 工具感兴趣，欢迎交流。
        </p>
      </div>
      <div class="closing-links">
        <a
          class="btn-secondary"
          href="https://github.com/honlu"
          target="_blank"
          rel="noreferrer"
        >
          GitHub ↗
        </a>
        <a class="btn-secondary" href="mailto:black.lu@qq.com">Email</a>
        <a class="btn-primary" :href="withBase('/about')">了解更多 →</a>
      </div>
    </section>
  </div>
</template>

<style scoped>
.andelu-home {
  max-width: 1120px;
  margin: 0 auto;
  padding: 36px 28px 96px;
}

.card-surface {
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
}

.card-interactive {
  color: inherit;
  text-decoration: none;
  transition:
    border-color 0.22s ease,
    background-color 0.22s ease,
    transform 0.22s ease,
    box-shadow 0.22s ease;
}

.card-interactive:hover {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-bg);
  transform: translateY(-2px);
  box-shadow: 0 12px 28px -18px rgba(15, 23, 42, 0.25);
}

/* Hero Bento */
.hero-bento {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);
  gap: 18px;
  align-items: stretch;
}

.hero-main {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 36px 36px 34px;
  background:
    radial-gradient(circle at 92% 12%, var(--vp-c-brand-soft), transparent 45%),
    var(--vp-c-bg-soft);
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  align-self: flex-start;
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  font-size: 12px;
  font-weight: 500;
  color: var(--vp-c-text-2);
  margin-bottom: 22px;
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #22c55e;
  box-shadow: 0 0 0 4px rgba(34, 197, 94, 0.18);
}

.hero-title {
  margin: 0;
  font-size: clamp(28px, 3.6vw, 42px);
  font-weight: 700;
  line-height: 1.24;
  letter-spacing: -0.02em;
  color: var(--vp-c-text-1);
}

.hero-accent {
  color: var(--vp-c-brand-1);
}

.hero-desc {
  margin: 18px 0 0;
  max-width: 560px;
  font-size: 15px;
  line-height: 1.8;
  color: var(--vp-c-text-2);
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 28px;
}

.btn-primary,
.btn-secondary,
.btn-ghost {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 40px;
  padding: 0 18px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
  transition: all 0.2s ease;
}

.btn-primary {
  background: var(--vp-c-brand-1);
  color: #fff;
}

.btn-primary:hover {
  background: var(--vp-c-brand-2);
  transform: translateY(-1px);
}

.btn-secondary {
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-1);
}

.btn-secondary:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.btn-ghost {
  color: var(--vp-c-text-2);
  padding: 0 12px;
}

.btn-ghost:hover {
  color: var(--vp-c-brand-1);
}

/* Profile Card */
.hero-profile {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
}

.profile-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.profile-avatar {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  border: 1px solid var(--vp-c-divider);
  object-fit: cover;
  flex-shrink: 0;
}

.profile-meta {
  min-width: 0;
}

.profile-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.profile-handle {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.profile-badge {
  margin-left: auto;
  padding: 3px 8px;
  border-radius: 6px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
}

.profile-terminal {
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg);
  overflow: hidden;
}

.terminal-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border-bottom: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}

.terminal-bar .dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--vp-c-divider);
}

.terminal-title {
  margin-left: 6px;
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  color: var(--vp-c-text-3);
}

.spec-list {
  margin: 0;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.spec-row {
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr);
  gap: 10px;
  font-size: 12.5px;
  line-height: 1.5;
}

.spec-row dt {
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-brand-1);
}

.spec-row dd {
  margin: 0;
  color: var(--vp-c-text-2);
}

.profile-quick-links {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: auto;
}

.quick-link {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  text-decoration: none;
  transition: border-color 0.2s ease;
}

.quick-link:hover {
  border-color: var(--vp-c-brand-1);
}

.quick-kicker {
  font-size: 11px;
  color: var(--vp-c-text-3);
}

.quick-text {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--vp-c-text-1);
}

/* Sections */
.home-section {
  margin-top: 64px;
}

.section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 22px;
}

.section-head-wrap {
  flex-wrap: wrap;
}

.section-kicker {
  display: block;
  margin-bottom: 6px;
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.14em;
  color: var(--vp-c-brand-1);
}

.section-head h2,
.home-closing h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--vp-c-text-1);
}

.section-sub {
  font-size: 13px;
  color: var(--vp-c-text-3);
}

.section-more {
  font-size: 13.5px;
  font-weight: 500;
  color: var(--vp-c-brand-1);
  text-decoration: none;
}

.section-more:hover {
  text-decoration: underline;
}

/* Bento Grid */
.bento-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 16px;
}

.bento-span-7 {
  grid-column: span 7;
}

.bento-span-5 {
  grid-column: span 5;
}

.bento-card {
  display: flex;
  flex-direction: column;
  padding: 24px;
}

.bento-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.bento-tag {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--vp-c-brand-1);
}

.bento-arrow {
  font-size: 16px;
  color: var(--vp-c-text-3);
}

.bento-card h3 {
  margin: 0;
  font-size: 19px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.bento-card p {
  margin: 10px 0 20px;
  font-size: 14px;
  line-height: 1.75;
  color: var(--vp-c-text-2);
}

.chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: auto;
}

.chip {
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  font-size: 12px;
  color: var(--vp-c-text-2);
}

.stack-hint {
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.stack-groups {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 2px;
}

.stack-group {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr);
  align-items: center;
  gap: 12px;
}

.stack-label {
  font-size: 12.5px;
  color: var(--vp-c-text-3);
}

.stack-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.stack-pill {
  padding: 4px 10px;
  border-radius: 8px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-text-1);
}

/* Knowledge Base Grid */
.notes-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.note-card {
  display: flex;
  flex-direction: column;
  padding: 20px 22px;
}

.note-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.note-index {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
}

.note-badge {
  padding: 2px 8px;
  border-radius: 6px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  font-size: 11px;
  color: var(--vp-c-text-3);
}

.note-card h3 {
  margin: 0;
  font-size: 17px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.note-card p {
  margin: 8px 0 0;
  font-size: 13.5px;
  line-height: 1.68;
  color: var(--vp-c-text-2);
}

/* Projects */
.filter-tabs {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 4px;
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
}

.filter-tab {
  padding: 5px 12px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: all 0.18s ease;
}

.filter-tab:hover {
  color: var(--vp-c-text-1);
}

.filter-tab.active {
  background: var(--vp-c-bg);
  color: var(--vp-c-brand-1);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.projects-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.project-card {
  display: flex;
  flex-direction: column;
  padding: 22px;
}

.project-card.is-featured {
  background:
    linear-gradient(180deg, var(--vp-c-brand-soft) 0%, transparent 48%),
    var(--vp-c-bg-soft);
}

.project-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 16px;
}

.project-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.project-tag {
  padding: 2px 8px;
  border-radius: 6px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  font-size: 11px;
  color: var(--vp-c-text-2);
}

.project-stars {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(245, 158, 11, 0.12);
  border: 1px solid rgba(245, 158, 11, 0.28);
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  font-weight: 600;
  color: #b45309;
  white-space: nowrap;
}

.dark .project-stars {
  background: rgba(251, 191, 36, 0.12);
  border-color: rgba(251, 191, 36, 0.28);
  color: #fbbf24;
}

.star-icon {
  width: 13px;
  height: 13px;
  fill: currentColor;
  flex-shrink: 0;
}

.contrib-block {
  margin-top: 28px;
  padding-top: 24px;
  border-top: 1px dashed var(--vp-c-divider);
}

.contrib-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.contrib-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.contrib-sub {
  font-size: 12.5px;
  color: var(--vp-c-text-3);
}

.contrib-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.contrib-card {
  display: flex;
  flex-direction: column;
  padding: 20px 22px;
}

.contrib-card h3 {
  margin: 0;
  font-family: var(--vp-font-family-mono);
  font-size: 16px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.contrib-badge {
  padding: 2px 8px;
  border-radius: 6px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 600;
}

.pr-badge {
  padding: 2px 8px;
  border-radius: 6px;
  background: rgba(34, 197, 94, 0.12);
  color: #15803d;
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 500;
}

.dark .pr-badge {
  color: #4ade80;
}

.contrib-pr {
  margin: 10px 0 0;
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1.65;
  color: var(--vp-c-text-1);
}

.contrib-desc {
  margin: 6px 0 18px;
  font-size: 13px;
  line-height: 1.65;
  color: var(--vp-c-text-3);
}

.project-card h3 {
  margin: 0;
  font-family: var(--vp-font-family-mono);
  font-size: 16.5px;
  font-weight: 600;
  color: var(--vp-c-text-1);
}

.project-card p {
  margin: 10px 0 20px;
  font-size: 13.5px;
  line-height: 1.72;
  color: var(--vp-c-text-2);
}

.project-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px dashed var(--vp-c-divider);
  font-size: 12px;
}

.project-date {
  color: var(--vp-c-text-3);
}

.project-link {
  font-weight: 500;
  color: var(--vp-c-brand-1);
}

/* Closing */
.home-closing {
  margin-top: 64px;
  padding: 30px 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.closing-copy p {
  margin: 8px 0 0;
  max-width: 560px;
  font-size: 14px;
  line-height: 1.75;
  color: var(--vp-c-text-2);
}

.closing-links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  flex-shrink: 0;
}

/* Responsive */
@media (max-width: 960px) {
  .hero-bento {
    grid-template-columns: 1fr;
  }

  .bento-span-7,
  .bento-span-5 {
    grid-column: span 12;
  }

  .notes-grid,
  .projects-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .home-closing {
    flex-direction: column;
    align-items: flex-start;
  }
}

@media (max-width: 640px) {
  .andelu-home {
    padding: 20px 16px 64px;
  }

  .hero-main {
    padding: 26px 22px;
  }

  .hero-profile {
    padding: 20px;
  }

  .stack-group {
    grid-template-columns: 1fr;
    gap: 6px;
  }

  .notes-grid,
  .projects-grid,
  .contrib-grid,
  .profile-quick-links {
    grid-template-columns: 1fr;
  }

  .home-section {
    margin-top: 48px;
  }

  .home-closing {
    padding: 24px 20px;
  }
}
</style>
