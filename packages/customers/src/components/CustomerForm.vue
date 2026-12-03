<script setup lang="ts">
import { reactive, watch } from 'vue'
import type { Customer, CustomerInput } from '../types'
import { CUSTOMER_STATUSES } from '../types'

const props = defineProps<{ initial?: Customer | null }>()
const emit = defineEmits<{ submit: [input: CustomerInput]; cancel: [] }>()

const form = reactive<CustomerInput>({
  company: '',
  contactName: '',
  email: '',
  phone: '',
  country: '',
  vatId: '',
  status: 'lead',
})

watch(
  () => props.initial,
  (customer) => {
    Object.assign(form, {
      company: customer?.company ?? '',
      contactName: customer?.contactName ?? '',
      email: customer?.email ?? '',
      phone: customer?.phone ?? '',
      country: customer?.country ?? '',
      vatId: customer?.vatId ?? '',
      status: customer?.status ?? 'lead',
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
      >Company
      <input
        class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        v-model="form.company"
        required
    /></label>
    <label class="grid gap-1.5 text-sm font-medium text-foreground"
      >Contact name
      <input
        class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        v-model="form.contactName"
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
    <label class="grid gap-1.5 text-sm font-medium text-foreground"
      >Country
      <input
        class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        v-model="form.country"
        required
    /></label>
    <label class="grid gap-1.5 text-sm font-medium text-foreground"
      >VAT ID
      <input
        class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        v-model="form.vatId"
    /></label>
    <label class="grid gap-1.5 text-sm font-medium text-foreground">
      Status
      <select
        class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        v-model="form.status"
      >
        <option v-for="status in CUSTOMER_STATUSES" :key="status" :value="status">
          {{ status }}
        </option>
      </select>
    </label>
    <div class="flex gap-2">
      <button
        type="submit"
        class="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium whitespace-nowrap text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
      >
        {{ initial ? 'Save customer' : 'Create customer' }}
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
