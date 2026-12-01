<template>
  <div class="login-page">
    <div class="deco deco-1"></div>
    <div class="deco deco-2"></div>
    <div class="deco deco-3"></div>

    <div class="login-card">
      <!-- 左侧品牌区 -->
      <div class="brand-side">
        <div class="brand-logo">🎉</div>
        <h1 class="brand-title">社团活动管理平台</h1>
        <p class="brand-sub">发布活动 · 报名签到 · 统一管理</p>
        <ul class="brand-points">
          <li>🏫 百团活动一站式发布与报名</li>
          <li>✅ 在线签到与报名名单管理</li>
          <li>🛡️ 多角色权限，审核井然有序</li>
        </ul>
      </div>

      <!-- 右侧表单区 -->
      <div class="form-side">
        <h2 class="form-title">欢迎登录</h2>
        <p class="form-desc">请输入学号和密码进入平台</p>

        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-position="top"
          @submit.prevent="onSubmit"
        >
          <el-form-item label="身份" prop="role">
            <el-select
              ref="roleRef"
              v-model="form.role"
              size="large"
              class="full-width"
              @keyup.enter="handleEnter('role')"
            >
              <el-option v-for="r in roleOptions" :key="r.value" :label="r.label" :value="r.value" />
            </el-select>
          </el-form-item>

          <el-form-item :label="accountLabel" prop="username">
            <el-input
              ref="usernameRef"
              v-model="form.username"
              :placeholder="`请输入${accountLabel}`"
              clearable
              size="large"
              :prefix-icon="User"
              @keyup.enter="handleEnter('username')"
            />
          </el-form-item>

          <el-form-item label="密码" prop="password">
            <el-input
              ref="passwordRef"
              v-model="form.password"
              type="password"
              placeholder="请输入密码"
              clearable
              show-password
              size="large"
              :prefix-icon="Lock"
              @keyup.enter="handleEnter('password')"
            />
          </el-form-item>

          <div class="form-extra">
            <el-checkbox v-model="remember">记住学号</el-checkbox>
            <div class="login-links">
              <router-link to="/forgot" class="link">忘记密码？</router-link>
              <router-link to="/register" class="link">立即注册</router-link>
            </div>
          </div>

          <el-button
            type="primary"
            size="large"
            class="login-btn"
            :loading="loading"
            @click="onSubmit"
          >
            {{ loading ? '登录中...' : '登 录' }}
          </el-button>
        </el-form>

        <!-- 演示账号：账号密码统一取自 mock/demoData.js 的 DEMO_ACCOUNTS，页面内不再硬编码 -->
        <div v-if="demoAccounts.length" class="demo-box">
          <div class="demo-head">
            <span class="demo-label">演示账号</span>
            <span class="demo-hint">点击任一身份可自动填入</span>
          </div>
          <div class="demo-list">
            <button
              v-for="a in demoAccounts"
              :key="a.username"
              type="button"
              class="demo-item"
              :class="{ active: form.username === a.username }"
              @click="fillDemo(a)"
            >
              <span class="demo-role">{{ a.roleLabel }}</span>
              <span class="demo-acc">{{ a.username }} / {{ a.password }}</span>
            </button>
          </div>
        </div>

        <p class="tip">注册用户请使用学号和刚设置的密码登录</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { useFormKeys } from '@/composables/useFormKeys'
import { ROLE_HOME, ROLES, ACCOUNT_LABEL } from '@/utils/constants'
import { DEMO_ACCOUNTS } from '@/mock/demoData'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const demoAccounts = DEMO_ACCOUNTS

/** 点击演示账号：身份、账号、密码一次性填入 */
function fillDemo(account) {
  form.role = account.role
  form.username = account.username
  form.password = account.password
  formRef.value?.clearValidate()
}

const formRef = ref()
const roleRef = ref()
const usernameRef = ref()
const passwordRef = ref()
const loading = ref(false)
const remember = ref(false)
const roleOptions = Object.values(ROLES)
const form = reactive({ role: 'student', username: '', password: '' })

const accountLabel = computed(() => ACCOUNT_LABEL[form.role] || '学号')

const rules = {
  role: [{ required: true, message: '请选择身份', trigger: 'change' }],
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

function onEscape() {
  form.username = ''
  form.password = ''
  formRef.value?.clearValidate()
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
}

const { handleEnter } = useFormKeys({
  refMap: { role: roleRef, username: usernameRef, password: passwordRef },
  order: ['role', 'username', 'password'],
  onSubmit,
  onEscape,
})

onMounted(() => {
  if (typeof route.query.username === 'string' && route.query.username) {
    form.username = route.query.username
    ElMessage.success(route.query.from === 'forgot' ? '密码重置成功，请使用新密码登录' : '注册成功，请登录')
  } else {
    const remembered = localStorage.getItem('campus_remember_username')
    if (remembered) {
      remember.value = true
      form.username = remembered
    }
  }
})

async function onSubmit() {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  loading.value = true
  try {
    await userStore.login(form.username, form.password, form.role)
    if (remember.value) localStorage.setItem('campus_remember_username', form.username.trim())
    else localStorage.removeItem('campus_remember_username')
    ElMessage.success('登录成功，欢迎回来')
    const redirect = route.query.redirect
    const fallback = ROLE_HOME[userStore.role] || '/dashboard'
    const isValid =
      typeof redirect === 'string' &&
      redirect.startsWith('/') &&
      redirect !== '/' &&
      redirect !== '/login' &&
      redirect !== '/register'
    router.replace(isValid ? redirect : fallback)
  } catch (err) {
    // 账号或密码不正确：停留登录页，不进入主界面
    ElMessage.error(err.message || '登录失败，请重试')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped lang="scss">
.login-page {
  min-height: 100%;
  background: var(--gradient);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  overflow: hidden;
}

.deco {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.13);
}
.deco-1 {
  width: 320px;
  height: 320px;
  top: -100px;
  right: -80px;
}
.deco-2 {
  width: 220px;
  height: 220px;
  bottom: -60px;
  left: -60px;
}
.deco-3 {
  width: 140px;
  height: 140px;
  bottom: 120px;
  right: 16%;
}

.login-card {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 960px;
  background: #fff;
  border-radius: 24px;
  box-shadow: 0 24px 60px rgba(31, 42, 68, 0.25);
  display: grid;
  grid-template-columns: 1fr 1fr;
  overflow: hidden;
  min-height: 520px;
}

.brand-side {
  background: var(--gradient);
  color: #fff;
  padding: 48px 40px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.brand-logo {
  font-size: 48px;
}
.brand-title {
  margin-top: 18px;
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 1px;
}
.brand-sub {
  margin-top: 10px;
  opacity: 0.88;
}
.brand-points {
  margin-top: 32px;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 16px;
  font-size: 14px;
  opacity: 0.95;
}

.form-side {
  padding: 48px 44px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.form-title {
  font-size: 24px;
  font-weight: 700;
}
.form-desc {
  margin: 8px 0 28px;
  color: var(--text-sub);
  font-size: 14px;
}

.form-extra {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}
.link {
  color: var(--primary);
  font-size: 13px;
}
.login-links {
  display: flex;
  align-items: center;
  gap: 14px;
}

.login-btn {
  width: 100%;
  height: 46px;
  font-size: 16px;
  font-weight: 600;
  border: none;
}

.demo-box {
  margin-top: 22px;
  padding: 14px 16px;
  border-radius: 14px;
  background: #f6f8ff;
  border: 1px solid #e6ecff;
}
.demo-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 10px;
}
.demo-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--text);
}
.demo-hint {
  font-size: 12px;
  color: var(--text-sub);
}
.demo-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 8px;
}
.demo-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 999px;
  cursor: pointer;
  background: #fff;
  border: 1px solid #e2e9ff;
  transition: all 0.2s ease;
}
.demo-item:hover {
  border-color: var(--primary);
  box-shadow: 0 6px 16px rgba(79, 124, 255, 0.16);
}
.demo-item.active {
  border-color: var(--primary);
  background: #eef4ff;
}
.demo-role {
  font-size: 12px;
  font-weight: 600;
  color: var(--primary);
}
.demo-acc {
  font-size: 12px;
  color: var(--text-sub);
}
.tip {
  margin-top: 14px;
  font-size: 12px;
  color: var(--text-sub);
}

@media (max-width: 860px) {
  .login-card {
    grid-template-columns: 1fr;
  }
  .brand-side {
    display: none;
  }
}
</style>
