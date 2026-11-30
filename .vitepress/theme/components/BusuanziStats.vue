<script setup lang="ts">
// 标签由不蒜子官方脚本填充；路由切换在主题入口统一刷新计数。
</script>

<template>
  <section class="busuanzi-card" aria-label="访问统计">
    <div class="busuanzi-card__item">
      <span class="busuanzi-card__label">本站总访问量</span>
      <strong id="busuanzi_value_site_pv" class="busuanzi-card__value">…</strong>
      <span class="busuanzi-card__unit">次</span>
    </div>
    <div class="busuanzi-card__item">
      <span class="busuanzi-card__label">本站访客数</span>
      <strong id="busuanzi_value_site_uv" class="busuanzi-card__value">…</strong>
      <span class="busuanzi-card__unit">人</span>
    </div>
    <div class="busuanzi-card__item">
      <span class="busuanzi-card__label">本文阅读量</span>
      <strong id="busuanzi_value_page_pv" class="busuanzi-card__value">…</strong>
      <span class="busuanzi-card__unit">次</span>
    </div>
    <p class="busuanzi-card__note">极简网页计数 · 不蒜子</p>
  </section>
</template>

<style scoped>
.busuanzi-card {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: center;
  padding: 18px 20px;
  margin: 20px 0 24px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}

.busuanzi-card__item {
  display: flex;
  gap: 6px;
  align-items: baseline;
}

.busuanzi-card__label,
.busuanzi-card__unit,
.busuanzi-card__note {
  color: var(--vp-c-text-2);
  font-size: 13px;
}

.busuanzi-card__value {
  color: var(--vp-c-brand-1);
  font-size: 24px;
  line-height: 1.2;
}

.busuanzi-card__note {
  margin: 0 0 0 auto;
}

@media (max-width: 640px) {
  .busuanzi-card {
    gap: 12px;
    padding: 15px 16px;
  }
  .busuanzi-card__note {
    width: 100%;
    margin-left: 0;
  }
}
</style>
