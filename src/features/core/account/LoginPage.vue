<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { PhEye, PhEyeSlash, PhWarningCircle } from '@phosphor-icons/vue'
import { validMobile } from './login'
import { asciiDigits, localizeDigits } from '../../../shared/locale/digits'
import type { SignIn } from './login'
import type { LoginMessage } from './locales'
import butterflyDark from './art/butterfly-dark.webp'
import butterflyLight from './art/butterfly-light.webp'

const props = defineProps<{ theme: 'dark' | 'light'; signIn?: SignIn }>()
const emit = defineEmits<{ authenticated: [] }>()
const { locale, t } = useI18n()
const input = reactive({ mobile: '', password: '' })
const fieldErrors = reactive<{ mobile?: LoginMessage; password?: LoginMessage }>({})
const error = ref<LoginMessage>()
const busy = ref(false)
const visiblePassword = ref(false)
const mobileField = ref<HTMLInputElement>()
const passwordField = ref<HTMLInputElement>()
const mobileText = computed(() => localizeDigits(input.mobile, locale.value))

onMounted(() => {
  const alternateArtwork = new Image()
  alternateArtwork.src = props.theme === 'dark' ? butterflyLight : butterflyDark
})

function updateMobile(event: Event) {
  if (event instanceof InputEvent && event.isComposing) return
  const target = event.currentTarget
  if (!(target instanceof HTMLInputElement)) return
  input.mobile = asciiDigits(target.value)
  fieldErrors.mobile = undefined
  error.value = undefined

  if (target.value === mobileText.value) return
  const start = target.selectionStart
  const end = target.selectionEnd
  target.value = mobileText.value
  if (start !== null && end !== null) target.setSelectionRange(start, end)
}

async function submit() {
  if (busy.value) return
  error.value = undefined
  const mobile = input.mobile.trim()
  fieldErrors.mobile = mobile ? (validMobile(mobile) ? undefined : 'invalidMobile') : 'mobileRequired'
  fieldErrors.password = input.password ? undefined : 'passwordRequired'

  if (fieldErrors.mobile || fieldErrors.password) {
    await nextTick()
    if (fieldErrors.mobile) mobileField.value?.focus()
    else passwordField.value?.focus()
    return
  }

  if (!props.signIn) {
    error.value = 'unavailable'
    return
  }

  busy.value = true
  try {
    const result = await props.signIn({ mobile, password: input.password })
    if (result.status === 'rejected') {
      error.value = 'invalidCredentials'
      return
    }
    input.password = ''
    visiblePassword.value = false
    emit('authenticated')
  } catch {
    error.value = 'unexpected'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <main class="sign-in">
    <div class="sign-in-backdrop" :data-tone="theme" aria-hidden="true">
      <img
        :src="theme === 'dark' ? butterflyDark : butterflyLight"
        alt=""
        width="1800"
        height="600"
        decoding="async"
      >
    </div>

    <section class="sign-in-content" aria-labelledby="login-title">
      <header class="sign-in-heading">
        <h1 id="login-title">{{ t('account.title') }}</h1>
        <p>{{ t('account.description') }}</p>
      </header>

      <form class="sign-in-form" novalidate :aria-busy="busy" @submit.prevent="submit">
        <div class="field">
          <label for="login-mobile">{{ t('account.mobile') }}</label>
          <div class="input-surface" :data-invalid="!!fieldErrors.mobile">
            <input
              id="login-mobile"
              ref="mobileField"
              :value="mobileText"
              dir="ltr"
              type="tel"
              autocomplete="username"
              inputmode="tel"
              :placeholder="t('account.mobileHint')"
              :aria-invalid="!!fieldErrors.mobile"
              :aria-describedby="fieldErrors.mobile ? 'login-mobile-error' : undefined"
              required
              @input="updateMobile"
              @compositionend="updateMobile"
            >
          </div>
          <Transition name="feedback">
            <p v-if="fieldErrors.mobile" id="login-mobile-error" class="field-error">{{ t('account.' + fieldErrors.mobile) }}</p>
          </Transition>
        </div>

        <div class="field">
          <label for="login-password">{{ t('account.password') }}</label>
          <div class="input-surface password-row" :data-invalid="!!fieldErrors.password">
            <input
              id="login-password"
              ref="passwordField"
              v-model="input.password"
              :type="visiblePassword ? 'text' : 'password'"
              :dir="visiblePassword ? 'auto' : undefined"
              autocomplete="current-password"
              :aria-invalid="!!fieldErrors.password"
              :aria-describedby="fieldErrors.password ? 'login-password-error' : undefined"
              required
              @input="fieldErrors.password = undefined; error = undefined"
            >
            <button
              class="visibility-button"
              type="button"
              :aria-label="t(visiblePassword ? 'account.hidePassword' : 'account.showPassword')"
              aria-controls="login-password"
              @click="visiblePassword = !visiblePassword"
            >
              <Transition name="visibility">
                <PhEyeSlash v-if="visiblePassword" key="visible" :size="18" aria-hidden="true" />
                <PhEye v-else key="hidden" :size="18" aria-hidden="true" />
              </Transition>
            </button>
          </div>
          <Transition name="feedback">
            <p v-if="fieldErrors.password" id="login-password-error" class="field-error">{{ t('account.' + fieldErrors.password) }}</p>
          </Transition>
        </div>

        <button class="submit-button" type="submit" :disabled="busy">
          <span>{{ t(busy ? 'account.pending' : 'account.submit') }}</span>
          <Transition name="feedback"><span v-if="busy" class="spinner" aria-hidden="true"></span></Transition>
        </button>
        <Transition name="feedback">
          <p v-if="error" role="alert" class="form-error"><PhWarningCircle :size="18" aria-hidden="true" />{{ t('account.' + error) }}</p>
        </Transition>
      </form>
    </section>
  </main>
</template>

<style scoped>
.sign-in {
  position: relative;
  isolation: isolate;
  display: grid;
  justify-items: center;
  align-items: start;
  overflow: clip;
  padding: clamp(4.1rem, calc(23svh - 3rem), 10rem) 1.25rem 3rem;
}

.sign-in-backdrop {
  --fade-edge: to right;
  position: absolute;
  z-index: -1;
  inset-block-start: clamp(0rem, 3svh, 2rem);
  inset-inline-end: -5rem;
  inline-size: min(65rem, 64vw);
  block-size: clamp(30rem, 72svh, 47rem);
  opacity: .41;
  pointer-events: none;
  mix-blend-mode: multiply;
  mask-image:
    radial-gradient(ellipse 60% 56% at 56% 50%, #000 24%, transparent 93%),
    linear-gradient(var(--fade-edge), transparent 10%, #000 55%);
  mask-composite: intersect;
  animation: backdrop-arrive .8s var(--motion-ease) both;
}

.sign-in-backdrop:dir(rtl) { --fade-edge: to left; }
.sign-in-backdrop[data-tone='dark'] { opacity: .52; mix-blend-mode: screen; }

.sign-in-backdrop img {
  display: block;
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
  object-position: 76% center;
}

.sign-in-content {
  inline-size: min(23.75rem, 100%);
  min-inline-size: 0;
}

.sign-in-heading {
  margin-block-end: 1.85rem;
  text-align: center;
  animation: arrive .46s var(--motion-ease) both;
}

h1 {
  margin: 0;
  font-size: clamp(2.22rem, 4.4vw, 3.1rem);
  font-weight: 680;
  line-height: 1.1;
  letter-spacing: -.062em;
  text-wrap: balance;
}

h1:lang(fa) {
  font-size: clamp(2.13rem, 4.2vw, 2.98rem);
  font-weight: 730;
  line-height: 1.3;
  letter-spacing: 0;
}

.sign-in-heading p {
  margin: .7rem 0 0;
  color: var(--subtle);
  font-size: .97rem;
  line-height: 1.7;
  text-wrap: balance;
}

.sign-in-form {
  display: grid;
  gap: 1.12rem;
  animation: arrive .46s .07s var(--motion-ease) both;
}

.field { display: grid; gap: .38rem; }
.field label { font-size: .9rem; font-weight: 600; }

.input-surface {
  display: grid;
  min-inline-size: 0;
  min-block-size: 3rem;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: .72rem;
  background: var(--field);
  transition: border-color var(--motion-quick), box-shadow var(--motion-quick), background var(--motion-quick);
}

.input-surface:focus-within {
  border-color: var(--indicator);
  box-shadow: 0 0 0 3px var(--focus-ring);
}

.input-surface[data-invalid='true'] { border-color: var(--danger); }

.field input {
  inline-size: 100%;
  min-inline-size: 0;
  padding: .59rem .85rem;
  border: 0;
  outline: 0;
  color: var(--ink);
  background: transparent;
}

.field:dir(rtl) input { text-align: right; }
.field input::placeholder { color: var(--subtle); opacity: .84; }

.password-row { grid-template-columns: minmax(0, 1fr) 2.8rem; }
.visibility-button {
  display: grid;
  place-items: center;
  min-inline-size: 2.75rem;
  margin: .16rem;
  padding: 0;
  border: 0;
  border-radius: .42rem;
  color: var(--subtle);
  background: transparent;
  transition: background var(--motion-quick), color var(--motion-quick);
}
.visibility-button svg { grid-area: 1 / 1; }
.visibility-button:hover { color: var(--ink); background: var(--surface-hover); }
.visibility-button:focus-visible { outline-offset: -2px; }

.field-error { margin: 0; color: var(--danger); font-size: .85rem; }

.submit-button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: .55rem;
  min-block-size: 3rem;
  margin-block-start: .13rem;
  padding: .55rem 1rem;
  border: 1px solid transparent;
  border-radius: .72rem;
  color: var(--primary-ink);
  background: var(--primary);
  background-image: linear-gradient(112deg, transparent 30%, color-mix(in srgb, #5d76ee 16%, transparent));
  box-shadow: 0 1px 2px var(--overlay-shadow);
  font-weight: 630;
  transition: background var(--motion-quick), translate var(--motion-quick) var(--motion-ease);
}

.submit-button:hover:not(:disabled) { background-color: var(--primary-hover); translate: 0 -1px; }
.submit-button:active:not(:disabled) { translate: 0 1px; }
.submit-button:disabled { opacity: .8; }

.spinner {
  inline-size: .9rem;
  block-size: .9rem;
  border: 2px solid currentColor;
  border-inline-end-color: transparent;
  border-radius: 50%;
  animation: spin .75s linear infinite;
}

.form-error {
  display: flex;
  align-items: center;
  gap: .55rem;
  margin: 0;
  padding: .65rem .72rem;
  border-radius: var(--radius-control);
  font-size: .9rem;
}
.form-error svg { flex: none; }
.form-error { color: var(--danger); background: var(--danger-bg); }

.feedback-enter-active, .feedback-leave-active {
  transition: opacity var(--motion-quick), transform var(--motion-menu) var(--motion-ease);
}
.feedback-enter-from, .feedback-leave-to { opacity: 0; transform: translateY(-.22rem); }

.visibility-enter-active, .visibility-leave-active {
  transition: transform var(--motion-menu) var(--motion-ease), opacity var(--motion-quick);
}
.visibility-enter-from, .visibility-leave-to { opacity: 0; transform: scale(.72); }

@keyframes arrive {
  from { opacity: 0; transform: translateY(.66rem); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes spin { to { transform: rotate(1turn); } }

@keyframes backdrop-arrive {
  from { filter: saturate(.75); transform: translateY(.8rem) scale(1.025); }
  to { filter: none; transform: none; }
}

@media (max-width: 760px) {
  .sign-in-backdrop {
    inset-block-start: -.9rem;
    inset-inline: auto -4.5rem;
    inline-size: clamp(19rem, 70vw, 30rem);
    block-size: 14rem;
    opacity: .22;
    mask-image: radial-gradient(ellipse 58% 55% at 52% 38%, #000 13%, transparent 91%);
  }

  .sign-in-backdrop[data-tone='dark'] { opacity: .32; }
}

@media (max-height: 540px) {
  .sign-in { align-items: start; padding-block: 1.3rem 2rem; }
}
</style>
