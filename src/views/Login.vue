<template>
  <div class="login-page">
    <div class="bg-orb orb-1"></div>
    <div class="bg-orb orb-2"></div>

    <el-card class="login-card" shadow="always">
      <div class="brand">
        <div class="brand-icon">🎓</div>
        <h1>社团活动管理平台</h1>
        <p class="sub">校团委 · 社团联合会</p>
      </div>

      <el-form ref="formRef" :model="form" :rules="rules" @submit.prevent>
        <el-form-item prop="username">
          <el-input
            v-model="form.username"
            size="large"
            placeholder="请输入用户名"
            :prefix-icon="User"
            clearable
          />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="form.password"
            type="password"
            size="large"
            placeholder="请输入密码"
            :prefix-icon="Lock"
            show-password
            @keyup.enter="onSubmit"
          />
        </el-form-item>
        <el-button
          type="primary"
          size="large"
          :loading="loading"
          class="submit-btn"
          @click="onSubmit"
        >
          登 录
        </el-button>
      </el-form>

      <el-divider>演示账号（点击快速填充）</el-divider>
      <div class="accounts">
        <el-tag
          v-for="a in accounts"
          :key="a.username"
          class="account-tag"
          :type="a.type"
          effect="plain"
          @click="fill(a)"
        >
          {{ a.label }}
        </el-tag>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const formRef = ref()
const loading = ref(false)

const form = reactive({ username: 'student', password: '123456' })

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码至少 6 位', trigger: 'blur' },
  ],
}

const accounts = [
  { label: '学生 / 张三', username: 'student', password: '123456', type: 'success' },
  { label: '社团管理员 / 李四', username: 'club', password: '123456', type: 'warning' },
  { label: '系统管理员 / 王五', username: 'admin', password: '123456', type: 'danger' },
]

function fill(a) {
  form.username = a.username
  form.password = a.password
}

async function onSubmit() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    await userStore.login({ ...form })
    ElMessage.success(`欢迎回来，${userStore.user.name}`)
    // 有 redirect 且角色匹配则回原页，否则回角色首页
    const redirect = route.query.redirect
    router.replace(redirect && redirect !== '/login' ? redirect : userStore.homePath)
  } catch (e) {
    /* 错误提示已在拦截器处理 */
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  position: relative;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(145deg, #073f33 0%, #0a6b54 48%, #0f8a6d 100%);
  overflow: hidden;
}
.bg-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(70px);
  opacity: .5;
}
.orb-1 { width: 380px; height: 380px; background: #2fa98a; top: -80px; left: -60px; }
.orb-2 { width: 460px; height: 460px; background: #e2a03c; bottom: -140px; right: -100px; }

.login-card {
  position: relative;
  width: 400px;
  border-radius: 16px;
  padding: 8px 6px 14px;
  backdrop-filter: blur(8px);
  background: rgba(255, 255, 255, .96);
}
.brand { text-align: center; margin-bottom: 18px; }
.brand-icon { font-size: 40px; }
.brand h1 { margin: 6px 0 4px; font-size: 20px; color: var(--ink); }
.brand .sub { margin: 0; font-size: 12px; color: var(--ink-3); }
.submit-btn { width: 100%; letter-spacing: 4px; }
.accounts { display: flex; flex-direction: column; gap: 8px; }
.account-tag {
  cursor: pointer;
  justify-content: center;
  width: 100%;
  padding: 6px 0;
}
:deep(.el-card__body) { padding: 26px 24px; }
</style>