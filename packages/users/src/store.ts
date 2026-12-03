import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { User, UserInput } from './types'
import { usersService, type UsersService } from './service'

export function createUsersStore(service: UsersService = usersService) {
  return defineStore('users', () => {
    const users = ref<User[]>([])
    const query = ref('')
    const selectedId = ref<string | null>(null)
    const loading = ref(false)

    const filtered = computed(() => {
      const q = query.value.trim().toLowerCase()
      if (!q) return users.value
      return users.value.filter((u) =>
        [u.firstName, u.lastName, u.email, u.role, u.status].some((v) =>
          v.toLowerCase().includes(q),
        ),
      )
    })
    const selected = computed(() => users.value.find((u) => u.id === selectedId.value) ?? null)
    const activeCount = computed(() => users.value.filter((u) => u.status === 'active').length)

    async function load(): Promise<void> {
      loading.value = true
      try {
        users.value = await service.list()
      } finally {
        loading.value = false
      }
    }

    async function create(input: UserInput): Promise<User> {
      const user = await service.create(input)
      users.value.push(user)
      selectedId.value = user.id
      return user
    }

    async function update(id: string, input: Partial<UserInput>): Promise<void> {
      const updated = await service.update(id, input)
      if (!updated) return
      const idx = users.value.findIndex((u) => u.id === id)
      if (idx >= 0) users.value[idx] = updated
    }

    async function remove(id: string): Promise<void> {
      if (await service.remove(id)) {
        users.value = users.value.filter((u) => u.id !== id)
        if (selectedId.value === id) selectedId.value = null
      }
    }

    function select(id: string | null): void {
      selectedId.value = id
    }

    return {
      users,
      query,
      selectedId,
      loading,
      filtered,
      selected,
      activeCount,
      load,
      create,
      update,
      remove,
      select,
    }
  })
}

export const useUsersStore = createUsersStore()
