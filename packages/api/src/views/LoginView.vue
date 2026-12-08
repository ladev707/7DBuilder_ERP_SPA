<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { authSession } from '../config'
import { errorMessage } from '../errors'

const route = useRoute()
const router = useRouter()

const email = ref('')
const password = ref('')
const submitting = ref(false)
const error = ref<string | null>(null)

function redirectTarget(): string {
  const redirect = route.query.redirect
  return typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')
    ? redirect
    : '/'
}

async function onSubmit(): Promise<void> {
  submitting.value = true
  error.value = null
  try {
    await authSession.login(email.value.trim(), password.value)
    await router.replace(redirectTarget())
  } catch (e) {
    error.value = errorMessage(e)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <main class="grid min-h-screen place-items-center bg-background p-4">
    <form
      class="grid w-full max-w-sm gap-4 rounded-xl border bg-card p-6 text-card-foreground shadow-sm"
      @submit.prevent="onSubmit"
    >
      <header class="flex items-center gap-3">
        <span
          class="grid size-10 place-items-center rounded-[10px] bg-primary text-base font-extrabold tracking-tight text-primary-foreground"
          >7D</span
        >
        <div class="leading-tight">
          <h1 class="text-lg font-bold text-foreground">Sign in</h1>
          <p class="text-sm text-muted-foreground">7DBuilder back-office account</p>
        </div>
      </header>

      <p
        v-if="error"
        role="alert"
        class="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
      >
        {{ error }}
      </p>

      <label class="grid gap-1.5 text-sm font-medium text-foreground"
        >Email
        <input
          v-model="email"
          type="email"
          autocomplete="username"
          required
          class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
      /></label>
      <label class="grid gap-1.5 text-sm font-medium text-foreground"
        >Password
        <input
          v-model="password"
          type="password"
          autocomplete="current-password"
          required
          minlength="8"
          class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
      /></label>

      <button
        type="submit"
        :disabled="submitting"
        class="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium whitespace-nowrap text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50"
      >
        {{ submitting ? 'Signing in…' : 'Sign in' }}
      </button>
    </form>
  </main>
</template>
