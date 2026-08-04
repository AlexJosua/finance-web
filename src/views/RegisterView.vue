<script setup lang="ts">
import { reactive, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { getErrorMessage } from '../api/http'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const router = useRouter()

const form = reactive({
  name: '',
  email: '',
  password: '',
})

const error = ref('')
const success = ref('')
const shake = ref(false)

async function onSubmit() {
  error.value = ''
  success.value = ''
  shake.value = false
  try {
    await auth.register({ ...form })
    success.value = 'Account created. Please sign in.'
    setTimeout(() => {
      router.push({ name: 'login' })
    }, 800)
  } catch (err) {
    error.value = getErrorMessage(err, 'Registration failed')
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
        <h1>Start tracking today</h1>
        <p>Create an account, then sign in to unlock your personal ledger.</p>
      </div>
    </aside>

    <section class="auth-panel">
      <form
        class="auth-card auth-enter"
        :class="{ 'auth-shake': shake }"
        @submit.prevent="onSubmit"
      >
        <p class="eyebrow">Join</p>
        <h1>Create account</h1>
        <p class="muted">Register first, then sign in to receive your token.</p>

        <label>
          Name
          <input v-model="form.name" type="text" required autocomplete="name" />
        </label>

        <label>
          Email
          <input v-model="form.email" type="email" required autocomplete="email" />
        </label>

        <label>
          Password
          <input
            v-model="form.password"
            type="password"
            required
            minlength="6"
            autocomplete="new-password"
          />
        </label>

        <p v-if="error" class="error">{{ error }}</p>
        <p v-if="success" class="success">{{ success }}</p>

        <button
          class="btn btn-primary"
          :class="{ 'btn-pulse': auth.loading }"
          type="submit"
          :disabled="auth.loading"
        >
          {{ auth.loading ? 'Creating…' : 'Register' }}
        </button>

        <p class="auth-footer">
          Already registered?
          <RouterLink to="/login">Sign in</RouterLink>
        </p>
      </form>
    </section>
  </div>
</template>
