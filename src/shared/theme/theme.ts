import { computed, nextTick, ref, watch } from 'vue'

type Theme = 'dark' | 'light'
const storageKey = 'papilio.theme'

export function createPanelTheme() {
  const media = matchMedia('(prefers-color-scheme: dark)')
  const preference = localStorage.getItem(storageKey)
  const selected = ref<Theme | null>(preference === 'dark' || preference === 'light' ? preference : null)
  const system = ref<Theme>(media.matches ? 'dark' : 'light')
  const theme = computed(() => selected.value ?? system.value)
  const root = document.documentElement
  let transition: ViewTransition | undefined

  media.addEventListener('change', event => { system.value = event.matches ? 'dark' : 'light' })
  watch(theme, value => { root.dataset.theme = value }, { immediate: true })

  function toggleTheme(event: MouseEvent) {
    const next = theme.value === 'dark' ? 'light' : 'dark'
    const apply = () => {
      selected.value = next
      localStorage.setItem(storageKey, next)
    }
    if (typeof document.startViewTransition !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches || transition) {
      transition?.skipTransition()
      apply()
      return
    }

    const trigger = event.currentTarget
    const bounds = trigger instanceof HTMLElement ? trigger.getBoundingClientRect() : undefined
    root.style.setProperty('--theme-origin-x', bounds ? `${bounds.left + bounds.width / 2}px` : '50%')
    root.style.setProperty('--theme-origin-y', bounds ? `${bounds.top + bounds.height / 2}px` : '50%')
    root.classList.add('theme-changing')

    transition = document.startViewTransition(async () => {
      apply()
      await nextTick()
    })
    const cleanup = () => {
      transition = undefined
      root.classList.remove('theme-changing')
      root.style.removeProperty('--theme-origin-x')
      root.style.removeProperty('--theme-origin-y')
    }
    void transition.finished.then(cleanup, cleanup)
  }

  return { theme, toggleTheme }
}
