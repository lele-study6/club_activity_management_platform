<template>
  <div class="forgot-page">
    <div class="deco deco-1"></div>
    <div class="deco deco-2"></div>

    <div class="forgot-card">
      <div class="forgot-head">
        <div class="head-logo">🔑</div>
        <h1 class="head-title">找回密码</h1>
        <p class="head-desc">通过注册时绑定的手机号验证身份，重置登录密码</p>
      </div>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        class="forgot-form"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="账号" prop="username">
              <el-input ref="usernameRef" v-model="form.username" placeholder="6-12 位数字账号" clearable size="large" maxlength="12" @keyup.enter="handleEnter('username')" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="注册手机号" prop="phone">
              <el-input ref="phoneRef" v-model="form.phone" placeholder="11 位手机号" clearable size="large" maxlength="11" @keyup.enter="handleEnter('phone')" />
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <el-form-item label="短信验证码" prop="code">
              <div class="code-row">
                <el-input ref="codeRef" v-model="form.code" placeholder="6 位验证码" clearable size="large" maxlength="6" @keyup.enter="handleEnter('code')" />
                <el-button
                  size="large"
                  round
                  plain
                  class="code-btn"
                  :disabled="countdown > 0 || sending"
                  :loading="sending"
                  @click="sendCode"
                >
                  {{ countdown > 0 ? `${countdown}s 后重发` : '获取验证码' }}
                </el-button>
              </div>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="新密码" prop="password">
              <el-input
                ref="passwordRef"
                v-model="form.password"
                type="password"
                placeholder="大小写字母+数字+特殊字符"
                clearable
                show-password
                size="large"
                @keyup.enter="handleEnter('password')"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="确认新密码" prop="confirm">
              <el-input
                ref="confirmRef"
                v-model="form.confirm"
                type="password"
                placeholder="请再次输入新密码"
                clearable
                show-password
                size="large"
                @keyup.enter="handleEnter('confirm')"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <div class="pwd-hint">
          新密码需 8-20 位，必须同时包含大写字母、小写字母、数字和特殊字符，
          <b>不能包含空格和下划线</b>。
        </div>

        <el-button type="primary" size="large" class="submit-btn" :loading="loading" @click="onSubmit">
          {{ loading ? '提交中...' : '重置密码' }}
        </el-button>

        <div class="back-link">
          想起密码了？<router-link to="/login">返回登录</router-link>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { authApi } from '@/api/modules/auth'
import { useFormKeys } from '@/composables/useFormKeys'
import { PASSWORD_RULE, PHONE_RULE } from '@/utils/constants'

const router = useRouter()

const formRef = ref()
const usernameRef = ref()
const phoneRef = ref()
const codeRef = ref()
const passwordRef = ref()
const confirmRef = ref()
const loading = ref(false)
const sending = ref(false)
const countdown = ref(0)
let timer = null

const form = reactive({
  username: '',
  phone: '',
  code: '',
  password: '',
  confirm: ''
})

const rules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入注册手机号', trigger: 'blur' },
    { pattern: PHONE_RULE.pattern, message: PHONE_RULE.message, trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { pattern: /^\d{6}$/, message: '验证码为 6 位数字', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请设置新密码', trigger: 'blur' },
    { pattern: PASSWORD_RULE.pattern, message: PASSWORD_RULE.message, trigger: 'blur' }
  ],
  confirm: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    {
      validator: (_rule, value, callback) => {
        if (value !== form.password) callback(new Error('两次输入的密码不一致'))
        else callback()
      },
      trigger: 'blur'
    }
  ]
}

async function sendCode() {
  try {
    await formRef.value.validateField(['username', 'phone'])
  } catch {
    return
  }
  sending.value = true
  try {
    const res = await authApi.sendSmsCode(form.username, form.phone)
    ElMessage.success(`验证码已发送，演示验证码：${res.code}`)
    countdown.value = 60
    timer = setInterval(() => {
      countdown.value -= 1
      if (countdown.value <= 0) {
        clearInterval(timer)
        timer = null
      }
    }, 1000)
  } catch (err) {
    ElMessage.error(err.message || '验证码发送失败')
  } finally {
    sending.value = false
  }
}

function onEscape() {
  Object.assign(form, { username: '', phone: '', code: '', password: '', confirm: '' })
  formRef.value?.clearValidate()
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
}

const { handleEnter } = useFormKeys({
  refMap: {
    username: usernameRef, phone: phoneRef, code: codeRef,
    password: passwordRef, confirm: confirmRef,
  },
  order: ['username', 'phone', 'code', 'password', 'confirm'],
  onSubmit,
  onEscape,
})

async function onSubmit() {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  loading.value = true
  try {
    await authApi.resetPassword(form.username, form.code, form.password)
    router.replace({ path: '/login', query: { username: form.username.trim(), from: 'forgot' } })
  } catch (err) {
    ElMessage.error(err.message || '重置失败，请重试')
  } finally {
    loading.value = false
  }
}

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<style scoped lang="scss">
.forgot-page {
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
  width: 300px;
  height: 300px;
  top: -90px;
  left: -70px;
}
.deco-2 {
  width: 200px;
  height: 200px;
  bottom: -60px;
  right: -50px;
}

.forgot-card {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 560px;
  background: #fff;
  border-radius: 24px;
  box-shadow: 0 24px 60px rgba(31, 42, 68, 0.25);
  padding: 40px 44px;
}
.forgot-head {
  text-align: center;
  margin-bottom: 28px;
}
.head-logo {
  font-size: 40px;
}
.head-title {
  margin-top: 12px;
  font-size: 24px;
  font-weight: 700;
}
.head-desc {
  margin-top: 8px;
  color: var(--text-sub);
  font-size: 14px;
}

.code-row {
  display: flex;
  gap: 12px;
  width: 100%;
}
.code-row .el-input {
  flex: 1;
}
.code-btn {
  flex-shrink: 0;
}

.pwd-hint {
  background: #f7f9ff;
  border-radius: 10px;
  padding: 12px 14px;
  font-size: 12px;
  color: var(--text-sub);
  line-height: 1.7;
  margin-bottom: 20px;
}

.submit-btn {
  width: 100%;
  height: 46px;
  font-size: 16px;
  font-weight: 600;
  border: none;
}
.back-link {
  margin-top: 18px;
  text-align: center;
  font-size: 13px;
  color: var(--text-sub);
}
.back-link a {
  color: var(--primary);
}
</style>
