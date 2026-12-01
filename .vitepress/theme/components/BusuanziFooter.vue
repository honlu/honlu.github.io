<template>
  <div class="busuanzi-footer" aria-label="访问统计">
    <span>总访问量 <strong id="busuanzi_value_site_pv">…</strong> 次</span>
    <span class="busuanzi-footer__divider">·</span>
    <span>访客数 <strong id="busuanzi_value_site_uv">…</strong> 人</span>
    <span class="busuanzi-footer__divider">·</span>
    <span>本文阅读量 <strong id="busuanzi_value_page_pv">…</strong> 次</span>
  </div>
</template>

<style scoped>
.busuanzi-footer {
  padding: 0 24px 24px;
  color: var(--vp-c-text-2);
  font-size: 12px;
  line-height: 1.8;
  text-align: center;
}

.busuanzi-footer strong {
  color: var(--vp-c-text-1);
  font-weight: 500;
}

.busuanzi-footer__divider {
  margin: 0 8px;
  color: var(--vp-c-text-3);
}

@media (max-width: 640px) {
  .busuanzi-footer {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 0 16px 20px;
  }

  .busuanzi-footer__divider {
    display: none;
  }
}
</style>
