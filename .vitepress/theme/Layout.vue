<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import BusuanziFooter from './components/BusuanziFooter.vue'
</script>

<template>
  <DefaultTheme.Layout>
    <template #layout-bottom>
      <BusuanziFooter />
    </template>
  </DefaultTheme.Layout>
</template>
