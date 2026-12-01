<template>
  <div class="register-page">
    <div class="deco deco-1"></div>
    <div class="deco deco-2"></div>

    <div class="register-card">
      <div class="register-head">
        <div class="head-logo">✨</div>
        <h1 class="head-title">创建账号</h1>
        <p class="head-desc">加入社团活动管理平台，开启精彩校园生活</p>
      </div>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        class="register-form"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="身份" prop="role">
              <el-select ref="roleRef" v-model="form.role" class="full-width" size="large" @keyup.enter="handleEnter('role')">
                <el-option v-for="r in roleOptions" :key="r.value" :label="r.label" :value="r.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="姓名" prop="name">
              <el-input ref="nameRef" v-model="form.name" placeholder="请输入真实姓名" clearable size="large" @keyup.enter="handleEnter('name')" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="accountLabel" prop="username">
              <el-input ref="usernameRef" v-model="form.username" :placeholder="`6-12 位数字${accountLabel}`" clearable size="large" maxlength="12" @keyup.enter="handleEnter('username')" />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="密码" prop="password">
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
            <el-form-item label="确认密码" prop="confirm">
              <el-input
                ref="confirmRef"
                v-model="form.confirm"
                type="password"
                placeholder="请再次输入密码"
                clearable
                show-password
                size="large"
                @keyup.enter="handleEnter('confirm')"
              />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="所属学院" prop="college">
              <el-select ref="collegeRef" v-model="form.college" placeholder="请选择学院" filterable size="large" class="full-width" @keyup.enter="handleEnter('college')">
                <el-option v-for="c in colleges" :key="c" :label="c" :value="c" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机号" prop="phone">
              <el-input ref="phoneRef" v-model="form.phone" placeholder="11 位手机号" clearable size="large" maxlength="11" @keyup.enter="handleEnter('phone')" />
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <el-form-item label="邮箱（选填）" prop="email">
              <el-input ref="emailRef" v-model="form.email" placeholder="example@mail.com" clearable size="large" @keyup.enter="handleEnter('email')" />
            </el-form-item>
          </el-col>
        </el-row>

        <div class="pwd-hint">
          密码需 8-20 位，必须同时包含大写字母、小写字母、数字和特殊字符（如 !@#$%^&*），
          <b>不能包含空格和下划线</b>。
        </div>

        <el-button type="primary" size="large" class="submit-btn" :loading="loading" @click="onSubmit">
          {{ loading ? '注册中...' : '注 册' }}
        </el-button>

        <div class="back-link">
          已有账号？<router-link to="/login">返回登录</router-link>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { useFormKeys } from '@/composables/useFormKeys'
import { findUser, findByPhone } from '@/mock/demoData'
import { COLLEGES, PASSWORD_RULE, PHONE_RULE, USERNAME_RULE, ROLES, ACCOUNT_LABEL } from '@/utils/constants'

const router = useRouter()
const userStore = useUserStore()

const formRef = ref()
const roleRef = ref()
const nameRef = ref()
const usernameRef = ref()
const passwordRef = ref()
const confirmRef = ref()
const collegeRef = ref()
const phoneRef = ref()
const emailRef = ref()
const loading = ref(false)
const colleges = COLLEGES
const roleOptions = Object.values(ROLES)

const form = reactive({
  role: 'student',
  name: '',
  username: '',
  password: '',
  confirm: '',
  college: '',
  phone: '',
  email: ''
})

const accountLabel = computed(() => ACCOUNT_LABEL[form.role] || '学号')

const rules = {
  role: [{ required: true, message: '请选择身份', trigger: 'change' }],
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' },
    { pattern: /^[\u4e00-\u9fa5A-Za-z·]{2,20}$/, message: '姓名为 2-20 位中文或字母', trigger: 'blur' }
  ],
  username: [
    { required: true, message: '请输入账号', trigger: 'blur' },
    { pattern: USERNAME_RULE.pattern, message: USERNAME_RULE.message, trigger: 'blur' },
    {
      validator: (_rule, value, callback) => {
        if (findUser(value)) callback(new Error('该学号/工号已注册，请直接登录'))
        else callback()
      },
      trigger: 'blur'
    }
  ],
  password: [
    { required: true, message: '请设置密码', trigger: 'blur' },
    { pattern: PASSWORD_RULE.pattern, message: PASSWORD_RULE.message, trigger: 'blur' }
  ],
  confirm: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    { validator: (rule, value, callback) => {
        if (value !== form.password) callback(new Error('两次输入的密码不一致'))
        else callback()
      }, trigger: 'blur' }
  ],
  college: [{ required: true, message: '请选择所属学院', trigger: 'change' }],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: PHONE_RULE.pattern, message: PHONE_RULE.message, trigger: 'blur' },
    {
      validator: (_rule, value, callback) => {
        if (findByPhone(value)) callback(new Error('该手机号已被注册，请更换手机号'))
        else callback()
      },
      trigger: 'blur'
    }
  ],
  email: [
    { pattern: /^$|^[\w.-]+@[\w.-]+\.\w+$/, message: '邮箱格式不正确', trigger: 'blur' }
  ]
}

function onEscape() {
  Object.assign(form, {
    role: 'student',
    name: '',
    username: '',
    password: '',
    confirm: '',
    college: '',
    phone: '',
    email: ''
  })
  formRef.value?.clearValidate()
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
}

const { handleEnter } = useFormKeys({
  refMap: {
    role: roleRef, name: nameRef, username: usernameRef, password: passwordRef,
    confirm: confirmRef, college: collegeRef, phone: phoneRef, email: emailRef,
  },
  order: ['role', 'name', 'username', 'password', 'confirm', 'college', 'phone', 'email'],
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
    await userStore.register(form)
    // 当前若还处于其他账号的登录态，先退出：否则守卫会把 /login 弹回原账号首页
    if (userStore.isLogin) userStore.logout()
    ElMessage.success('注册成功，请登录')
    router.replace({ path: '/login', query: { username: form.username.trim() } })
  } catch (err) {
    ElMessage.error(err.message || '注册失败，请重试')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped lang="scss">
.register-page {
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

.register-card {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 720px;
  background: #fff;
  border-radius: 24px;
  box-shadow: 0 24px 60px rgba(31, 42, 68, 0.25);
  padding: 40px 44px;
}
.register-head {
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

.full-width {
  width: 100%;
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
