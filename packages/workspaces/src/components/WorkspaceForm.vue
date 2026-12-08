<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import type { CustomerOption, JsonObject, Workspace, WorkspaceInput } from '../types'

type JsonField = 'properties' | 'settings' | 'customization'

const JSON_FIELDS: { key: JsonField; label: string }[] = [
  { key: 'properties', label: 'Properties' },
  { key: 'settings', label: 'Settings' },
  { key: 'customization', label: 'Customization' },
]

const props = defineProps<{
  initial?: Workspace | null
  customers?: CustomerOption[]
  saving?: boolean
}>()
const emit = defineEmits<{ submit: [input: WorkspaceInput]; cancel: [] }>()

const form = reactive({
  customerId: '',
  name: '',
  position: 0,
  isActive: true,
})
const json = reactive<Record<JsonField, string>>({
  properties: '',
  settings: '',
  customization: '',
})
const jsonErrors = ref<Partial<Record<JsonField, string>>>({})

const isEdit = computed(() => !!props.initial)
const hasCustomerOptions = computed(() => (props.customers?.length ?? 0) > 0)

function stringify(value: JsonObject | null | undefined): string {
  return value && Object.keys(value).length ? JSON.stringify(value, null, 2) : ''
}

watch(
  () => props.initial,
  (workspace) => {
    Object.assign(form, {
      customerId: workspace?.customerId ?? '',
      name: workspace?.name ?? '',
      position: workspace?.position ?? 0,
      isActive: workspace?.isActive ?? true,
    })
    for (const { key } of JSON_FIELDS) json[key] = stringify(workspace?.[key])
    jsonErrors.value = {}
  },
  { immediate: true },
)

/** Blank means "not provided"; otherwise the text must be a JSON object. */
function parseJson(key: JsonField): JsonObject | undefined | false {
  const text = json[key].trim()
  if (!text) return undefined
  try {
    const value: unknown = JSON.parse(text)
    if (value && typeof value === 'object' && !Array.isArray(value)) return value as JsonObject
    jsonErrors.value[key] = 'Must be a JSON object, e.g. {"key": "value"}'
  } catch (e) {
    jsonErrors.value[key] = e instanceof Error ? e.message : 'Invalid JSON'
  }
  return false
}

function onSubmit(): void {
  jsonErrors.value = {}
  const input: WorkspaceInput = {
    customerId: form.customerId.trim(),
    name: form.name.trim(),
    position: Number(form.position) || 0,
    isActive: form.isActive,
  }
  for (const { key } of JSON_FIELDS) {
    const value = parseJson(key)
    if (value === false) continue
    // An emptied field on edit clears the stored value; the backend treats null as "unchanged".
    if (value !== undefined) input[key] = value
    else if (props.initial?.[key] && Object.keys(props.initial[key]).length) input[key] = {}
  }
  if (Object.keys(jsonErrors.value).length) return
  emit('submit', input)
}
</script>

<template>
  <form
    class="grid max-w-2xl gap-3 rounded-xl border bg-card p-5 shadow-sm"
    @submit.prevent="onSubmit"
  >
    <div class="grid gap-3 sm:grid-cols-2">
      <label class="grid gap-1.5 text-sm font-medium text-foreground"
        >Owner (customer)
        <select
          v-if="hasCustomerOptions"
          v-model="form.customerId"
          :disabled="isEdit"
          required
          class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-60"
        >
          <option value="" disabled>Select a customer…</option>
          <option v-for="customer in customers" :key="customer.id" :value="customer.id">
            {{ customer.username }} · {{ customer.email }}
          </option>
        </select>
        <input
          v-else
          v-model="form.customerId"
          :disabled="isEdit"
          required
          placeholder="Customer UUID"
          pattern="[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}"
          class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 font-mono text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-60"
      /></label>
      <label class="grid gap-1.5 text-sm font-medium text-foreground"
        >Name
        <input
          v-model="form.name"
          required
          maxlength="255"
          placeholder="Personal Workspace"
          class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
      /></label>
      <label class="grid gap-1.5 text-sm font-medium text-foreground"
        >Position
        <input
          v-model.number="form.position"
          type="number"
          step="1"
          class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
      /></label>
      <label class="flex items-center gap-2 self-end pb-2 text-sm font-medium text-foreground">
        <input v-model="form.isActive" type="checkbox" class="size-4 accent-primary" />
        Active
      </label>
    </div>

    <label
      v-for="field in JSON_FIELDS"
      :key="field.key"
      class="grid gap-1.5 text-sm font-medium text-foreground"
    >
      {{ field.label }}
      <span class="font-normal text-muted-foreground">(JSON object, optional)</span>
      <textarea
        v-model="json[field.key]"
        rows="3"
        spellcheck="false"
        placeholder="{}"
        :aria-invalid="!!jsonErrors[field.key]"
        class="w-full rounded-md border border-input bg-card px-3 py-2 font-mono text-xs shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive"
      />
      <span v-if="jsonErrors[field.key]" class="text-xs font-normal text-destructive">
        {{ jsonErrors[field.key] }}
      </span>
    </label>

    <div class="flex gap-2">
      <button
        type="submit"
        :disabled="saving"
        class="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium whitespace-nowrap text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50"
      >
        {{ saving ? 'Saving…' : isEdit ? 'Save workspace' : 'Create workspace' }}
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
