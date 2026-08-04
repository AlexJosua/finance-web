<script setup lang="ts">
import axios from 'axios'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import ConfirmModal from './ConfirmModal.vue'
import { useAuthStore } from '../stores/auth'
import { useToastStore } from '../stores/toast'

const SIDEBAR_KEY = 'finance_sidebar_open'
/** Below this width: off-canvas drawer (phone + tablet). */
const OVERLAY_BREAKPOINT = 1024

const auth = useAuthStore()
const toast = useToastStore()
const router = useRouter()
const route = useRoute()

const isOverlay = ref(false)
const sidebarOpen = ref(true)
const drawerOpen = ref(false)
const showLogoutModal = ref(false)

const sidebarExpanded = computed(() => (isOverlay.value ? drawerOpen.value : sidebarOpen.value))

function readDesktopPreference() {
  const stored = localStorage.getItem(SIDEBAR_KEY)
  return stored === null ? true : stored === 'true'
}

function updateViewport() {
  const wasOverlay = isOverlay.value
  isOverlay.value = window.innerWidth < OVERLAY_BREAKPOINT
  if (!isOverlay.value) {
    drawerOpen.value = false
    document.body.style.overflow = ''
    if (wasOverlay) {
      sidebarOpen.value = readDesktopPreference()
    }
  }
}

function toggleSidebar() {
  if (isOverlay.value) {
    drawerOpen.value = !drawerOpen.value
    document.body.style.overflow = !drawerOpen.value ? '' : 'hidden'
    return
  }
  sidebarOpen.value = !sidebarOpen.value
  localStorage.setItem(SIDEBAR_KEY, String(sidebarOpen.value))
}

function closeDrawer() {
  if (isOverlay.value) {
    drawerOpen.value = false
    document.body.style.overflow = ''
  }
}

function askLogout() {
  showLogoutModal.value = true
}

function cancelLogout() {
  showLogoutModal.value = false
}

function confirmLogout() {
  auth.logout()
  showLogoutModal.value = false
  closeDrawer()
  toast.success('Logged out successfully')
  router.push({ name: 'login' })
}

onMounted(async () => {
  sidebarOpen.value = readDesktopPreference()
  updateViewport()
  window.addEventListener('resize', updateViewport)

  if (auth.isAuthenticated && !auth.user) {
    try {
      await auth.fetchProfile()
    } catch (err) {
      // Network/CORS failures should not wipe the session; only real 401s.
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        auth.logout()
        router.push({ name: 'login' })
      }
    }
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', updateViewport)
  document.body.style.overflow = ''
})

watch(
  () => route.fullPath,
  () => {
    closeDrawer()
  },
)
</script>

<template>
  <div
    class="app-shell"
    :class="{
      'sidebar-collapsed': !sidebarExpanded && !isOverlay,
      'is-overlay': isOverlay,
      'drawer-open': isOverlay && drawerOpen,
    }"
  >
    <Transition name="backdrop">
      <div
        v-if="isOverlay && drawerOpen"
        class="sidebar-backdrop"
        @click="closeDrawer"
      />
    </Transition>

    <aside
      class="sidebar"
      :class="{
        open: sidebarExpanded,
        collapsed: !sidebarExpanded && !isOverlay,
      }"
    >
      <div class="sidebar-brand">
        <span class="brand-mark">F</span>
        <div class="sidebar-brand-text">
          <p class="brand-name">Finance</p>
          <p class="brand-sub">Personal ledger</p>
        </div>
      </div>

      <nav class="sidebar-nav">
        <RouterLink to="/" exact-active-class="active" title="Dashboard" @click="closeDrawer">
          <span class="nav-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" />
            </svg>
          </span>
          <span class="nav-label">Dashboard</span>
        </RouterLink>
        <RouterLink
          to="/transactions"
          active-class="active"
          title="Transactions"
          @click="closeDrawer"
        >
          <span class="nav-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M8 7h12M8 12h12M8 17h12M4 7h.01M4 12h.01M4 17h.01" stroke-linecap="round" />
            </svg>
          </span>
          <span class="nav-label">Transactions</span>
        </RouterLink>
      </nav>

      <div class="sidebar-footer">
        <button type="button" class="sidebar-logout" title="Logout" @click="askLogout">
          <span class="nav-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
              <path
                d="M10 17H5a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h5M15 12H8M15 12l3-3M15 12l3 3"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </span>
          <span class="nav-label">Logout</span>
        </button>
      </div>
    </aside>

    <div class="content-area">
      <header class="content-header">
        <button
          type="button"
          class="btn btn-ghost sidebar-toggle"
          :aria-label="sidebarExpanded ? 'Close sidebar' : 'Open sidebar'"
          @click="toggleSidebar"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M4 7h16M4 12h16M4 17h16" stroke-linecap="round" />
          </svg>
        </button>

        <div class="user-area">
          <div v-if="auth.user" class="user-meta">
            <span class="user-name">{{ auth.user.name }}</span>
            <span class="user-email">{{ auth.user.email }}</span>
          </div>
        </div>
      </header>

      <main class="page">
        <RouterView />
      </main>
    </div>

    <ConfirmModal
      :open="showLogoutModal"
      title="Logout?"
      message="You will be signed out from this device. Continue?"
      confirm-label="Logout"
      loading-label="Logging out…"
      @confirm="confirmLogout"
      @cancel="cancelLogout"
    />
  </div>
</template>
