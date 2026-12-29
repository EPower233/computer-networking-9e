import { fileURLToPath } from 'node:url'
import { safeTeekStorage } from './teek-storage.mjs'

const here = f => fileURLToPath(new URL(f, import.meta.url))
const normalize = id => id?.split(/[?#]/, 1)[0].replaceAll('\\', '/')

// Replace the owner of Teek's hover layer at build time. Hiding that layer
// with CSS would leave its scroll listeners and a second switch alive.
export function readerEnhance() {
  let hover = false, scoped = false, palette = false, panel = false
  return {
    name: 'reader-enhance',
    enforce: 'pre',
    resolveId(id, importer) {
      // Only the book button. Keep the nested question marks on hover.
      if (id === '../../../common/popover/src/index.vue2.mjs' &&
          normalize(importer)?.endsWith('/theme-enhance/src/index.vue2.mjs')) {
        panel = true
        return here('./theme/ThemePanel.vue')
      }
      if (id === './components/spotlight-hover.vue2.mjs' &&
          normalize(importer)?.endsWith('/theme-enhance/src/spotlight.vue2.mjs')) {
        hover = true
        return here('./theme/BookSpotlight.vue')
      }
      if (id === 'epower:preferences') return here('./theme/preferences.js')
    },
    transform(source, id) {
      const file = normalize(id)
      if (file.endsWith('/vitepress-theme-teek/es/composables/use-storage.mjs')) return safeTeekStorage(source)
      if (file.endsWith('/vitepress-theme-teek/es/components/theme/theme-enhance/src/namespace.mjs')) {
        if (!source.includes('ns.storageKey("spotlight")')) this.error('Unrecognized Teek preference keys')
        scoped = true
        return "import { readerKey } from 'epower:preferences';\n" + source.replaceAll('ns.storageKey(', 'readerKey(')
      }
      if (file.endsWith('/vitepress-theme-teek/es/components/theme/theme-enhance/src/theme-color.vue2.mjs')) {
        // VueUse applies html.dark in a post watcher. Teek caches the previous
        // CSS brand, so refresh it before deriving the spread colors.
        const old = 'watch(isDark, updateThemeColor);'
        if (!source.includes(old)) this.error('Unrecognized Teek color watcher')
        palette = true
        return source.replace(old, `watch(isDark, () => {
      if (themeColorList.includes(themeColorName.value)) {
        const brand = getComputedStyle(document.documentElement).getPropertyValue(varNameList.vpBrand1);
        if (brand && brand !== primaryColor.value) {
          primaryColor.value = brand;
          return;
        }
      }
      updateThemeColor();
    }, { flush: "post" });`)
      }
      // #read/net-3-5/12 belongs to the offline router, not a CSS selector.
      if (file.endsWith('/article-heading-highlight/src/index.vue2.mjs')) {
        return source.replace('if (!isClient || !window.location.hash) return;',
          'if (!isClient || !/^#[a-zA-Z][a-zA-Z0-9_-]*$/.test(window.location.hash)) return;')
      }
      if (file.endsWith('/vitepress-theme-teek/es/composables/use-popover-size.mjs')) {
        // Closed popovers use v-show. Don't measure each on every wheel tick.
        return source.replace('useEventListener(() => window, "scroll", update);',
          'useEventListener(() => window, "scroll", () => { if (popoverEl.value?.style?.display !== "none") update() });')
      }
    },
    buildEnd(error) {
      if (!error && (!hover || !scoped || !palette || !panel)) this.error('Teek changed. Check theme panel, spotlight, storage and color integration.')
    }
  }
}
