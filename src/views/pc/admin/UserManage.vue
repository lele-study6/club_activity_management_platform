<template>
  <div class="user-manage page-container">
    <el-card shadow="never" class="card">
      <div class="card-head">
        <div class="head-left">
          <span class="card-title">用户管理</span>
          <span class="count">共 {{ list.length }} 个注册账号</span>
        </div>
        <div class="head-right">
          <el-button :icon="Download" @click="onExport">导出 JSON</el-button>
          <el-button :icon="Upload" @click="pickFile">导入 JSON</el-button>
          <el-button :icon="Refresh" @click="load">刷新</el-button>
          <input
            ref="importRef"
            type="file"
            accept="application/json,.json"
            class="hidden-input"
            @change="onImportFile"
          />
        </div>
      </div>

      <el-alert
        type="info"
        :closable="false"
        show-icon
        class="tip"
        title="此处仅显示通过注册页新注册的账号，可修改资料或注销；内置演示账号（student / club / admin）不在此列，不受影响。换电脑前先点“导出 JSON”，在新电脑上点“导入 JSON”即可恢复。"
      />

      <EmptyState v-if="!list.length" description="暂无注册用户，去登录页点“立即注册”创建" />

      <el-table v-else :data="list" stripe class="table">
        <el-table-column prop="username" label="账号" min-width="130" />
        <el-table-column prop="name" label="姓名" min-width="110" />
        <el-table-column label="身份" width="120">
          <template #default="{ row }">
            <el-tag :type="ROLE_TAG[row.role] || 'info'" effect="light" round>
              {{ ROLE_TEXT[row.role] || row.role }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="college" label="学院 / 部门" min-width="170" />
        <el-table-column prop="phone" label="手机号" min-width="130" />
        <el-table-column prop="email" label="邮箱" min-width="150" />
        <el-table-column label="注册日期" width="120">
          <template #default="{ row }">{{ row.registeredAt || '-' }}</template>
        </el-table-column>
        <el-table-column label="操作" width="140" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">修改</el-button>
            <el-button link type="danger" @click="onRemove(row)">注销</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" title="修改用户资料" width="540px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="账号">
          <el-input v-model="form.username" disabled />
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" maxlength="20" />
        </el-form-item>
        <el-form-item label="身份" prop="role">
          <el-select v-model="form.role" class="full-width">
            <el-option v-for="r in roleOptions" :key="r.value" :label="r.label" :value="r.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="学院 / 部门">
          <el-select v-model="form.college" class="full-width" filterable allow-create placeholder="请选择或输入">
            <el-option v-for="c in colleges" :key="c" :label="c" :value="c" />
          </el-select>
        </el-form-item>
        <el-form-item label="专业 / 部门">
          <el-input v-model="form.major" maxlength="20" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" maxlength="11" placeholder="11 位手机号" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="form.email" maxlength="40" />
        </el-form-item>
        <el-form-item label="新密码">
          <el-input
            v-model="form.password"
            type="password"
            show-password
            placeholder="留空表示不修改密码"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="onSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh, Download, Upload } from '@element-plus/icons-vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { readRegistered, writeRegistered, updateRegistered, removeUser } from '@/mock/demoData'
import { COLLEGES, ROLES, PHONE_RULE } from '@/utils/constants'

const ROLE_TEXT = { student: '学生', club: '社团管理员', admin: '系统管理员' }
const ROLE_TAG = { student: 'success', club: 'warning', admin: 'danger' }
const AVATAR = { student: '🧑‍🎓', club: '🎯', admin: '🛡️' }

const roleOptions = Object.values(ROLES)
const colleges = COLLEGES

const list = ref([])
function load() {
  list.value = readRegistered().map((u) => ({ ...u }))
}
load()

/* ---------------- 导出 / 导入 JSON（换电脑备份用） ---------------- */
const importRef = ref()

function onExport() {
  const data = readRegistered()
  if (!data.length) {
    ElMessage.warning('暂无注册数据可导出')
    return
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `注册账号_${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
  ElMessage.success(`已导出 ${data.length} 个账号，文件已下载`)
}

function pickFile() {
  importRef.value?.click()
}

function onImportFile(event) {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || '[]'))
      if (!Array.isArray(parsed)) throw new Error('bad json')
      const builtin = ['student', 'club', 'admin']
      const cur = readRegistered()
      let added = 0
      let updated = 0
      let skipped = 0
      parsed.forEach((u) => {
        const name = String(u?.username || '').trim()
        if (!name || builtin.includes(name)) {
          if (name) skipped++
          return
        }
        const idx = cur.findIndex((x) => (x.username || '').trim() === name)
        if (idx > -1) {
          cur[idx] = { ...cur[idx], ...u, username: name }
          updated++
        } else {
          cur.push({ ...u, username: name })
          added++
        }
      })
      writeRegistered(cur)
      load()
      ElMessage.success(
        `导入完成：新增 ${added} 个、更新 ${updated} 个${skipped ? `，跳过 ${skipped} 个内置账号` : ''}`
      )
    } catch {
      ElMessage.error('导入失败：文件不是有效的注册账号 JSON')
    }
  }
  reader.readAsText(file)
}

/* ---------------- 修改 ---------------- */
const dialogVisible = ref(false)
const formRef = ref()
const form = reactive({
  username: '',
  name: '',
  role: 'student',
  college: '',
  major: '',
  phone: '',
  email: '',
  password: ''
})

const rules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  role: [{ required: true, message: '请选择身份', trigger: 'change' }],
  phone: [
    {
      validator: (_rule, value, callback) => {
        if (!value || PHONE_RULE.pattern.test(value)) callback()
        else callback(new Error(PHONE_RULE.message))
      },
      trigger: 'blur'
    }
  ]
}

function openEdit(row) {
  Object.assign(form, {
    username: row.username,
    name: row.name || '',
    role: row.role || 'student',
    college: row.college || '',
    major: row.major || '',
    phone: row.phone || '',
    email: row.email || '',
    password: ''
  })
  dialogVisible.value = true
}

async function onSave() {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  const patch = {
    name: form.name.trim(),
    role: form.role,
    avatar: AVATAR[form.role] || '🧑‍🎓',
    college: form.college,
    major: form.major.trim(),
    phone: form.phone.trim(),
    email: form.email.trim() || '未填写'
  }
  if (form.password) {
    if (!/^[^\s]{6,20}$/.test(form.password)) {
      ElMessage.warning('新密码需 6-20 位且不能含空格')
      return
    }
    patch.password = form.password
  }
  const ok = updateRegistered(form.username, patch)
  if (!ok) {
    ElMessage.error('修改失败，该账号可能已被注销')
    dialogVisible.value = false
    load()
    return
  }
  dialogVisible.value = false
  ElMessage.success('已保存修改')
  load()
}

/* ---------------- 注销 ---------------- */
async function onRemove(row) {
  try {
    await ElMessageBox.confirm(
      `确定注销账号「${row.name}（${row.username}）」吗？注销后该账号无法登录，数据不可恢复。`,
      '注销确认',
      { type: 'warning', confirmButtonText: '确定注销', cancelButtonText: '取消' }
    )
  } catch {
    return
  }
  const ok = removeUser(row.username)
  if (!ok) {
    ElMessage.error('注销失败，请重试')
  } else {
    ElMessage.success('账号已注销')
  }
  load()
}
</script>

<style scoped lang="scss">
.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}
.head-left {
  display: flex;
  align-items: baseline;
  gap: 12px;
}
.card-title {
  font-size: 16px;
  font-weight: 700;
}
.count {
  font-size: 13px;
  color: var(--text-sub);
}
.head-right {
  display: flex;
  align-items: center;
  gap: 8px;
}
.hidden-input {
  display: none;
}
.tip {
  margin-bottom: 16px;
  border-radius: 12px;
}
.full-width {
  width: 100%;
}
</style>
