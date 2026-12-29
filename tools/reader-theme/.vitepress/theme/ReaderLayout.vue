<script setup>
import Teek from 'vitepress-theme-teek'
import { useData } from 'vitepress'
import { onMounted, watch } from 'vue'
const { isDark } = useData()
onMounted(() => {
  window.bookAppearance = (d) => { if(isDark.value !== d) isDark.value = d }
  watch(isDark, (d) => window.dispatchEvent(new CustomEvent('vp-appearance',{detail:d})))
})
</script>
<template>
  <Teek.Layout>
    <template #nav-bar-title-before><span id="vp-book-title">双语书架</span></template>
    <template #nav-bar-content-before><div id="vp-find"></div></template>
    <template #nav-bar-content-after><div id="bar"></div></template>
    <template #sidebar-nav-after><div id="toc"></div></template>
    <template #aside-top><div id="outline"></div></template>
    <template #layout-bottom>
      <div id="progress"></div>
      <button id="veil" aria-label="收起目录" hidden></button>
    </template>
  </Teek.Layout>
</template>
