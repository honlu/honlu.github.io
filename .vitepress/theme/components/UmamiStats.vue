<script setup lang="ts">
const shareUrl = 'https://cloud.umami.is/share/3mbH4n0bViGHu1gV'
</script>

<template>
  <section class="umami-card" aria-label="访问统计">
    <div class="umami-card__header">
      <div>
        <p class="umami-card__desc">PV、独立访客与热门内容 · Umami 只读公开报表</p>
      </div>
      <a class="umami-card__link" :href="shareUrl" target="_blank" rel="noopener noreferrer">
        新窗口打开 ↗
      </a>
    </div>
    <div class="umami-card__frame-wrap">
      <iframe
        class="umami-card__frame"
        :src="shareUrl"
        title="Andelu的空间访问统计"
        loading="lazy"
        referrerpolicy="no-referrer"
      />
    </div>
  </section>
</template>

<style scoped>
.umami-card {
  margin: 24px 0 28px;
  overflow: hidden;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}

.umami-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 20px;
  border-bottom: 1px solid var(--vp-c-divider);
}

.umami-card__title {
  margin: 0;
  border: 0;
  font-size: 20px;
  line-height: 1.4;
}

.umami-card__desc {
  margin: 5px 0 0;
  color: var(--vp-c-text-2);
  font-size: 13px;
  line-height: 1.6;
}

.umami-card__link {
  flex: none;
  color: var(--vp-c-brand-1);
  font-size: 14px;
  white-space: nowrap;
}

.umami-card__frame-wrap {
  background: var(--vp-c-bg);
}

.umami-card__frame {
  display: block;
  width: 100%;
  height: 850px;
  border: 0;
}

@media (max-width: 640px) {
  .umami-card__header {
    align-items: flex-start;
    flex-direction: column;
    gap: 10px;
    padding: 15px 16px;
  }

  .umami-card__frame {
    height: 960px;
  }
}
</style>
