<script setup lang="ts">
import { reactive, watch } from 'vue'
import type { User, UserInput } from '../types'
import { USER_ROLES, USER_STATUSES } from '../types'

const props = defineProps<{ initial?: User | null }>()
const emit = defineEmits<{ submit: [input: UserInput]; cancel: [] }>()

const form = reactive<UserInput>({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  role: 'viewer',
  status: 'invited',
})

watch(
  () => props.initial,
  (user) => {
    Object.assign(form, {
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
      role: user?.role ?? 'viewer',
      status: user?.status ?? 'invited',
    })
  },
  { immediate: true },
)
</script>

<template>
  <form
    class="grid max-w-md gap-3 rounded-xl border bg-card p-5 shadow-sm"
    @submit.prevent="emit('submit', { ...form })"
  >
    <label class="grid gap-1.5 text-sm font-medium text-foreground"
      >First name
      <input
        class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        v-model="form.firstName"
        required
    /></label>
    <label class="grid gap-1.5 text-sm font-medium text-foreground"
      >Last name
      <input
        class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        v-model="form.lastName"
        required
    /></label>
    <label class="grid gap-1.5 text-sm font-medium text-foreground"
      >Email
      <input
        class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        v-model="form.email"
        type="email"
        required
    /></label>
    <label class="grid gap-1.5 text-sm font-medium text-foreground"
      >Phone
      <input
        class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        v-model="form.phone"
        type="tel"
    /></label>
    <label class="grid gap-1.5 text-sm font-medium text-foreground">
      Role
      <select
        class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        v-model="form.role"
      >
        <option v-for="role in USER_ROLES" :key="role" :value="role">{{ role }}</option>
      </select>
    </label>
    <label class="grid gap-1.5 text-sm font-medium text-foreground">
      Status
      <select
        class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        v-model="form.status"
      >
        <option v-for="status in USER_STATUSES" :key="status" :value="status">{{ status }}</option>
      </select>
    </label>
    <div class="flex gap-2">
      <button
        type="submit"
        class="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium whitespace-nowrap text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
      >
        {{ initial ? 'Save user' : 'Create user' }}
      </button>
      <button
        type="button"
        class="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-input bg-card px-4 text-sm font-medium whitespace-nowrap shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground"
        @click="emit('cancel')"
      >
        Cancel
      </button>
    </div>
  </form>
</template>
