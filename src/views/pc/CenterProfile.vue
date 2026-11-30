<template>
  <el-card class="profile">
    <div class="card-head">
      <span class="card-title">个人资料</span>
      <el-button v-if="!editing" type="primary" plain round @click="startEdit">编辑资料</el-button>
    </div>

    <!-- 展示态 -->
    <el-descriptions v-if="!editing" :column="2" border>
      <el-descriptions-item label="姓名">{{ user?.name }}</el-descriptions-item>
      <el-descriptions-item :label="accountLabel">{{ user?.username }}</el-descriptions-item>
      <el-descriptions-item label="工/学号">{{ user?.id }}</el-descriptions-item>
      <el-descriptions-item label="角色">{{ userStore.roleLabel }}</el-descriptions-item>
      <el-descriptions-item label="学院">{{ user?.college }}</el-descriptions-item>
      <el-descriptions-item label="专业/部门">{{ user?.major }}</el-descriptions-item>
      <el-descriptions-item label="手机号">{{ user?.phone }}</el-descriptions-item>
      <el-descriptions-item label="邮箱">{{ user?.email }}</el-descriptions-item>
      <el-descriptions-item label="简介" :span="2">{{ user?.bio || '这个人很懒，什么都没留下~' }}</el-descriptions-item>
    </el-descriptions>

    <div class="danger-zone" v-if="!editing">
      <el-button type="danger" plain round @click="onDelete">注销账号</el-button>
      <span class="danger-tip">注销后该账号将从本地移除，可使用同一学号 / 工号重新注册</span>
    </div>

    <!-- 编辑态 -->
    <el-form v-if="editing" ref="formRef" :model="form" :rules="rules" label-position="top" class="edit-form">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="姓名" prop="name">
            <el-input v-model="form.name" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="手机号" prop="phone">
            <el-input v-model="form.phone" maxlength="11" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="邮箱" prop="email">
            <el-input v-model="form.email" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="学院">
            <el-input :model-value="user?.college" disabled />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="简介" prop="bio">
            <el-input v-model="form.bio" type="textarea" :rows="3" />
          </el-form-item>
        </el-col>
      </el-row>
      <div class="edit-actions">
        <el-button round @click="editing = false">取消</el-button>
        <el-button round type="primary" @click="onSave">保存</el-button>
      </div>
    </el-form>
  </el-card>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { PHONE_RULE, ACCOUNT_LABEL } from '@/utils/constants'

const router = useRouter()
const userStore = useUserStore()
const user = computed(() => userStore.user)
const accountLabel = computed(() => ACCOUNT_LABEL[userStore.role] || '学号')

const editing = ref(false)
const formRef = ref()
const form = reactive({ name: '', phone: '', email: '', bio: '' })

const rules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  phone: [{ pattern: PHONE_RULE.pattern, message: PHONE_RULE.message, trigger: 'blur' }],
  email: [{ pattern: /^$|^[\w.-]+@[\w.-]+\.\w+$/, message: '邮箱格式不正确', trigger: 'blur' }]
}

function startEdit() {
  form.name = user.value.name
  form.phone = user.value.phone
  form.email = user.value.email
  form.bio = user.value.bio
  editing.value = true
}

async function onSave() {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  userStore.updateProfile({ ...form })
  editing.value = false
  ElMessage.success('资料已保存')
}

async function onDelete() {
  try {
    await ElMessageBox.confirm(
      '注销后该账号将从本地注册表移除，可使用同一学号 / 工号重新注册。确定要注销当前账号吗？',
      '注销账号',
      {
        confirmButtonText: '确认注销',
        cancelButtonText: '取消',
        type: 'warning',
        confirmButtonClass: 'el-button--danger'
      }
    )
  } catch {
    return
  }
  try {
    await userStore.deleteAccount()
    ElMessage.success('账号已注销')
    router.replace('/login')
  } catch (err) {
    ElMessage.error(err.message || '注销失败')
  }
}
</script>

<style scoped lang="scss">
.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}
.card-title {
  font-size: 16px;
  font-weight: 700;
}
.edit-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}
.danger-zone {
  margin-top: 22px;
  padding-top: 18px;
  border-top: 1px dashed var(--border);
  display: flex;
  align-items: center;
  gap: 14px;
}
.danger-tip {
  font-size: 12px;
  color: var(--text-sub);
}
</style>
