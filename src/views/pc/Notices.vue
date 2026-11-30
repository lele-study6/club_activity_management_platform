<template>
  <div class="notices-page page-container">
    <div class="page-head">
      <div>
        <div class="page-head__eyebrow">CAMPUS BULLETIN</div>
        <h1 class="page-head__title">公告中心</h1>
        <p class="page-head__sub">社团活动最新通知，由社团管理员统一编辑发布</p>
      </div>
      <el-button v-if="canManage" type="primary" :icon="Plus" @click="openCreate">发布公告</el-button>
    </div>

    <el-empty v-if="!loading && !notices.length" description="暂无公告" />
    <el-row v-else :gutter="16">
      <el-col v-for="n in notices" :key="n.id" :xs="24" :md="12" :lg="8">
        <el-card class="notice-card" shadow="hover" @click="openDetail(n)">
          <div class="notice-top">
            <el-tag size="small" effect="plain">{{ n.publisher }}</el-tag>
            <span class="notice-date">{{ n.date }}</span>
          </div>
          <h3 class="notice-title">{{ n.title }}</h3>
          <p class="notice-content">{{ n.content }}</p>
          <div class="notice-foot" @click.stop>
            <el-button link type="primary" @click="openDetail(n)">查看详情</el-button>
            <template v-if="canManage">
              <el-button link type="primary" @click="openEdit(n)">编辑</el-button>
              <el-button link type="danger" @click="onDelete(n)">删除</el-button>
            </template>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog v-model="detailVisible" :title="current?.title || ''" width="560px">
      <div class="detail-meta">发布单位：{{ current?.publisher }}　发布时间：{{ current?.date }}</div>
      <p class="detail-content">{{ current?.content }}</p>
    </el-dialog>

    <el-dialog
      v-model="formVisible"
      :title="editingId ? '编辑公告' : '发布公告'"
      width="560px"
      :close-on-click-modal="false"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
        <el-form-item label="公告标题" prop="title">
          <el-input
            ref="titleRef"
            v-model="form.title"
            maxlength="60"
            show-word-limit
            placeholder="请输入公告标题"
            @keyup.enter="handleEnter('title')"
          />
        </el-form-item>
        <el-form-item label="公告内容" prop="content">
          <el-input
            v-model="form.content"
            type="textarea"
            :rows="6"
            maxlength="500"
            show-word-limit
            placeholder="请输入公告正文"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="onSave">保存发布</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { noticeApi } from '@/api/modules/notice'
import { useUserStore } from '@/stores/user'
import { useFormKeys } from '@/composables/useFormKeys'

const userStore = useUserStore()
const canManage = computed(() => ['club', 'admin'].includes(userStore.role))

const notices = ref([])
const loading = ref(false)
const detailVisible = ref(false)
const current = ref(null)
const formVisible = ref(false)
const editingId = ref('')
const saving = ref(false)
const formRef = ref()
const titleRef = ref()

const form = reactive({ title: '', content: '' })
const rules = {
  title: [{ required: true, message: '请输入公告标题', trigger: 'blur' }],
  content: [{ required: true, message: '请输入公告内容', trigger: 'blur' }],
}

const { handleEnter } = useFormKeys({
  refMap: { title: titleRef },
  order: ['title'],
  onSubmit: () => onSave(),
  onEscape: () => {
    if (formVisible.value) formVisible.value = false
  },
})

const publisher = computed(
  () => userStore.user?.name || userStore.user?.username || '社团管理员'
)

async function load() {
  loading.value = true
  try {
    notices.value = await noticeApi.list()
  } finally {
    loading.value = false
  }
}

function openDetail(notice) {
  current.value = notice
  detailVisible.value = true
}

function openCreate() {
  editingId.value = ''
  form.title = ''
  form.content = ''
  formVisible.value = true
}

function openEdit(notice) {
  editingId.value = notice.id
  form.title = notice.title
  form.content = notice.content
  formVisible.value = true
}

async function onSave() {
  try {
    await formRef.value?.validate()
  } catch {
    return
  }
  saving.value = true
  try {
    if (editingId.value) {
      await noticeApi.update(editingId.value, form)
      ElMessage.success('公告已更新')
    } else {
      await noticeApi.create({ ...form, publisher: publisher.value })
      ElMessage.success('公告已发布')
    }
    formVisible.value = false
    await load()
  } catch (err) {
    ElMessage.error(err.message || '保存失败，请重试')
  } finally {
    saving.value = false
  }
}

async function onDelete(notice) {
  try {
    await ElMessageBox.confirm(`确定删除公告「${notice.title}」吗？`, '提示', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消',
    })
  } catch {
    return
  }
  try {
    await noticeApi.remove(notice.id)
    ElMessage.success('公告已删除')
    await load()
  } catch (err) {
    ElMessage.error(err.message || '删除失败，请重试')
  }
}

onMounted(load)
</script>

<style scoped lang="scss">
.notices-page {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.notice-card {
  margin-bottom: 16px;
  border-radius: var(--radius);
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 14px 30px rgba(79, 124, 255, 0.14);
  }
}
.notice-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.notice-date {
  font-size: 12px;
  color: var(--text-sub);
}
.notice-title {
  margin: 12px 0 8px;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.5;
  color: var(--text);
}
.notice-content {
  font-size: 13px;
  line-height: 1.7;
  color: var(--text-sub);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 44px;
}
.notice-foot {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px dashed var(--border);
}
.detail-meta {
  font-size: 12px;
  color: var(--text-sub);
  margin-bottom: 14px;
}
.detail-content {
  font-size: 14px;
  line-height: 1.9;
  white-space: pre-wrap;
  color: var(--text);
}
</style>
