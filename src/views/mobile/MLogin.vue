<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showFailToast, showSuccessToast } from 'vant'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const roles = [
  { value: 'student', label: '学生' },
  { value: 'club', label: '社团' },
  { value: 'admin', label: '管理员' },
]

/* 与 mock/db.js、db.json 里的种子用户保持一致，改账号要两边一起改 */
const demos = [
  {
    role: 'student',
    roleLabel: '学生',
    username: 'student',
    password: 'Student@123',
    name: '林小棠 · 计算机学院',
  },
  {
    role: 'club',
    roleLabel: '社团管理员',
    username: 'club',
    password: 'Club@12345',
    name: '陈一舟 · 摄影社团',
  },
  {
    role: 'admin',
    roleLabel: '系统管理员',
    username: 'admin',
    password: 'Admin@1234',
    name: '王老师 · 校团委',
  },
]

const form = reactive({ username: 'student', password: 'Student@123' })
const activeRole = ref('student')
const submitting = ref(false)

function pickRole(role) {
  activeRole.value = role
  const demo = demos.find((item) => item.role === role)
  if (demo) {
    form.username = demo.username
    form.password = demo.password
  }
}

function fillDemo(demo) {
  activeRole.value = demo.role
  form.username = demo.username
  form.password = demo.password
}

async function onSubmit() {
  if (submitting.value) return
  submitting.value = true
  try {
    const logged = await userStore.login({ username: form.username, password: form.password })
    showSuccessToast(`欢迎回来，${logged.name}`)
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : ''
    // 移动端登录后默认落在移动端首页；只有 redirect 本身是 /m 路径才跟着走
    const target = redirect.startsWith('/m') ? redirect : '/m/activities'
    router.replace(target)
  } catch (err) {
    showFailToast(err.message || '登录失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="login">
    <span class="login__ring login__ring--a" aria-hidden="true"></span>
    <span class="login__ring login__ring--b" aria-hidden="true"></span>

    <div class="login__card">
      <div class="login__brand">
        <span class="login__logo">团</span>
        <div>
          <p class="login__eyebrow">CAMPUS CLUB PLATFORM</p>
          <h1 class="login__title">校园社团活动平台</h1>
          <p class="login__sub">校团委 · 社团联 活动发布、报名与审核</p>
        </div>
      </div>

      <div class="login__roles">
        <button
          v-for="role in roles"
          :key="role.value"
          type="button"
          class="role-chip"
          :class="{ 'is-active': activeRole === role.value }"
          @click="pickRole(role.value)"
        >
          {{ role.label }}
        </button>
      </div>

      <van-form @submit="onSubmit">
        <van-cell-group inset class="login__fields">
          <van-field
            v-model="form.username"
            name="username"
            label="账号"
            placeholder="请输入学号 / 社团账号 / 管理员账号"
            :rules="[{ required: true, message: '请输入账号' }]"
          />
          <van-field
            v-model="form.password"
            type="password"
            name="password"
            label="密码"
            placeholder="请输入密码"
            :rules="[{ required: true, message: '请输入密码' }]"
          />
        </van-cell-group>

        <div class="login__submit">
          <van-button type="primary" block round native-type="submit" :loading="submitting">
            登 录
          </van-button>
        </div>
      </van-form>

      <p class="login__divider"><span>演示账号 · 点击填入</span></p>

      <div class="login__demos">
        <button
          v-for="demo in demos"
          :key="demo.username"
          type="button"
          class="demo"
          @click="fillDemo(demo)"
        >
          <span class="demo__role">{{ demo.roleLabel }}</span>
          <span class="demo__account">{{ demo.username }} / {{ demo.password }}</span>
          <span class="demo__name">{{ demo.name }}</span>
        </button>
      </div>

      <p class="login__hint">
        演示数据保存在浏览器 localStorage，可在「我的」页底部重置。
      </p>
    </div>
  </div>
</template>

<style scoped>
.login {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 18px;
  overflow: hidden;
  /* 与活动列表 / 个人中心顶部的蓝紫渐变同一色系，避免登录页是墨绿、进去变蓝紫的割裂感 */
  background:
    radial-gradient(120% 80% at 110% 0%, rgba(138, 107, 255, 0.32), transparent 55%),
    linear-gradient(160deg, #24356e 0%, #3a63e0 48%, #4f7cff 100%);
}

.login__ring {
  position: absolute;
  border: 1px solid rgba(255, 255, 255, 0.13);
  border-radius: 50%;
  pointer-events: none;
}

.login__ring--a {
  width: 460px;
  height: 460px;
  top: -160px;
  right: -120px;
}

.login__ring--b {
  width: 720px;
  height: 720px;
  bottom: -420px;
  left: -220px;
}

.login__card {
  position: relative;
  width: 100%;
  max-width: 430px;
  padding: 26px 22px 22px;
  border-radius: 22px;
  background: #fff;
  box-shadow: 0 30px 70px rgba(15, 24, 48, 0.34);
}

.login__brand {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.login__logo {
  width: 46px;
  height: 46px;
  flex: none;
  border-radius: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(140deg, #4f7cff, #6a5cff);
  box-shadow: 0 8px 18px rgba(79, 124, 255, 0.32);
}

.login__eyebrow {
  font-size: 9px;
  letter-spacing: 0.2em;
  color: var(--brand);
  font-weight: 600;
  margin-bottom: 3px;
}

.login__title {
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.login__sub {
  margin-top: 3px;
  font-size: 11px;
  color: var(--ink-3);
}

.login__roles {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  padding: 4px;
  border-radius: 12px;
  background: #f1f4fc;
  margin-bottom: 16px;
}

.role-chip {
  border: none;
  background: transparent;
  border-radius: 9px;
  padding: 9px 0;
  font-size: 13px;
  color: var(--ink-2);
  cursor: pointer;
  transition: all 0.18s ease;
}

.role-chip.is-active {
  background: #fff;
  color: var(--brand-strong);
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(19, 36, 32, 0.08);
}

.login__fields {
  margin: 0 -4px;
}

.login__submit {
  margin-top: 18px;
}

.login__divider {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 20px 0 12px;
  font-size: 11px;
  color: var(--ink-3);
}

.login__divider::before,
.login__divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--line);
}

.login__demos {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.demo {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 9px 10px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: #fbfcff;
  cursor: pointer;
  text-align: left;
  transition: border-color 0.18s ease, background 0.18s ease;
}

.demo:hover {
  border-color: #c3d3ff;
  background: #f4f8ff;
}

.demo__role {
  flex: none;
  font-size: 10px;
  color: var(--brand-strong);
  background: var(--brand-soft);
  border-radius: 20px;
  padding: 2px 8px;
}

.demo__account {
  font-size: 11px;
  color: var(--ink-2);
  font-variant-numeric: tabular-nums;
}

.demo__name {
  margin-left: auto;
  font-size: 10px;
  color: var(--ink-3);
}

.login__hint {
  margin-top: 14px;
  font-size: 10px;
  line-height: 1.6;
  color: var(--ink-3);
  text-align: center;
}

/* 小屏（320–375）：卡片内边距与标题降一档，保证按钮不贴着边缘 */
@media (max-width: 375px) {
  .login { padding: 20px 12px; }
  .login__card { padding: 20px 16px 16px; border-radius: 18px; }
  .login__title { font-size: 21px; }
}

@media (min-width: 430px) {
  .login__card { max-width: 400px; }
}
</style>
