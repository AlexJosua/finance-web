<script setup lang="ts">
import { reactive, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { getErrorMessage } from '../api/http'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const form = reactive({
  email: '',
  password: '',
})

const error = ref('')
const shake = ref(false)

async function onSubmit() {
  error.value = ''
  shake.value = false
  try {
    await auth.login({ ...form })
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
    await router.push(redirect)
  } catch (err) {
    error.value = getErrorMessage(err, 'Login failed')
    shake.value = true
    window.setTimeout(() => {
      shake.value = false
    }, 450)
  }
}
</script>

<template>
  <div class="auth-split">
    <aside class="auth-visual">
      <div class="orb orb-a" />
      <div class="orb orb-b" />
      <div class="orb orb-c" />
      <div class="auth-visual-content">
        <p class="eyebrow">Finance</p>
        <h1>Own your cash flow</h1>
        <p>Track income, expenses, and balance in one calm workspace.</p>
      </div>
    </aside>

    <section class="auth-panel">
      <form
        class="auth-card auth-enter"
        :class="{ 'auth-shake': shake }"
        @submit.prevent="onSubmit"
      >
        <p class="eyebrow">Welcome back</p>
        <h1>Sign in</h1>
        <p class="muted">Track income and expenses with your account.</p>

        <label>
          Email
          <input v-model="form.email" type="email" required autocomplete="email" />
        </label>

        <label>
          Password
          <input v-model="form.password" type="password" required autocomplete="current-password" />
        </label>

        <p v-if="error" class="error">{{ error }}</p>

        <button
          class="btn btn-primary"
          :class="{ 'btn-pulse': auth.loading }"
          type="submit"
          :disabled="auth.loading"
        >
          {{ auth.loading ? 'Signing in…' : 'Sign in' }}
        </button>

        <p class="auth-footer">
          No account?
          <RouterLink to="/register">Create one</RouterLink>
        </p>
      </form>
    </section>
  </div>
</template>
