<script setup lang="ts">
import { computed } from 'vue'
import {
  DropdownMenuContent, DropdownMenuItemIndicator, DropdownMenuPortal,
  DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuRoot, DropdownMenuTrigger,
} from 'reka-ui'
import { PhCaretDown, PhCheck } from '@phosphor-icons/vue'
import { useI18n } from 'vue-i18n'
import type { PanelLocale } from './i18n'
import iran from './flags/ir-lion-and-sun.svg'
import unitedKingdom from './flags/gb.svg'

const { locale, t } = useI18n()
const languages = {
  fa: { name: 'فارسی', flag: iran },
  en: { name: 'English', flag: unitedKingdom },
} satisfies Record<PanelLocale, { name: string; flag: string }>
const selected = computed(() => languages[locale.value === 'en' ? 'en' : 'fa'])
const direction = computed(() => locale.value === 'en' ? 'ltr' : 'rtl')
</script>

<template>
  <DropdownMenuRoot :dir="direction">
    <DropdownMenuTrigger class="panel-language-trigger" :aria-label="t('app.language', { language: selected.name })">
      <img class="panel-language-flag" :src="selected.flag" alt="" width="21" height="14">
      <span>{{ selected.name }}</span>
      <PhCaretDown class="panel-language-caret" :size="12" weight="bold" aria-hidden="true" />
    </DropdownMenuTrigger>

    <DropdownMenuPortal>
      <DropdownMenuContent class="panel-language-menu" align="start" :side-offset="8">
        <DropdownMenuRadioGroup v-model="locale">
          <DropdownMenuRadioItem
            v-for="(language, code) in languages"
            :key="code"
            :value="code"
            class="panel-language-option"
          >
            <img class="panel-language-flag" :src="language.flag" alt="" width="21" height="14">
            <span :lang="code">{{ language.name }}</span>
            <DropdownMenuItemIndicator class="panel-language-check">
              <PhCheck :size="14" weight="bold" aria-hidden="true" />
            </DropdownMenuItemIndicator>
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>

<style>
.panel-language-trigger {
  display: inline-flex;
  align-items: center;
  gap: .58rem;
  min-block-size: 2.75rem;
  padding-inline: .8rem;
  border: 1px solid transparent;
  border-radius: var(--radius-control);
  color: var(--ink);
  background: transparent;
  font-size: .87rem;
  font-weight: 560;
  transition: background var(--motion-quick), border-color var(--motion-quick);
}

.panel-language-trigger:hover, .panel-language-trigger[data-state='open'] {
  border-color: var(--rule);
  background: var(--surface-hover);
}

.panel-language-caret {
  margin-inline-start: .14rem;
  color: var(--subtle);
  transition: rotate var(--motion-quick) var(--motion-ease);
}

.panel-language-trigger[data-state='open'] .panel-language-caret { rotate: 180deg; }

.panel-language-flag {
  flex: none;
  inline-size: 1.3125rem;
  block-size: .875rem;
  outline: 1px solid var(--rule);
  outline-offset: 0;
  border-radius: .14rem;
  object-fit: fill;
}

.panel-language-menu {
  z-index: 10;
  min-inline-size: 10rem;
  padding: .3rem;
  border: 1px solid var(--rule);
  border-radius: .8rem;
  background: var(--surface);
  box-shadow: 0 .6rem 2rem var(--overlay-shadow);
  transform-origin: var(--reka-dropdown-menu-content-transform-origin);
  animation: language-enter var(--motion-menu) var(--motion-ease) both;
}

.panel-language-menu[data-state='closed'] { animation: language-leave var(--motion-quick) ease-in both; }

.panel-language-option {
  display: grid;
  grid-template-columns: auto 1fr 1rem;
  align-items: center;
  gap: .65rem;
  min-block-size: 2.75rem;
  padding-inline: .6rem;
  border-radius: .55rem;
  font-size: .9rem;
  cursor: pointer;
  outline: none;
}

.panel-language-option[data-highlighted] { background: var(--surface-hover); }
.panel-language-check { display: grid; place-items: center; color: var(--accent); }

@keyframes language-enter {
  from { opacity: 0; transform: translateY(-.3rem) scale(.96); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

@keyframes language-leave {
  to { opacity: 0; transform: translateY(-.18rem) scale(.98); }
}
</style>
