<template>
  <div class="publish-page">
    <el-card shadow="never" class="form-card">
      <template #header>
        <div class="card-head">
          <span class="title">发布社团活动</span>
          <el-tag type="warning" effect="plain" size="small">
            提交后需系统管理员审核通过才会展示
          </el-tag>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
        class="form"
      >
        <el-form-item label="活动标题" prop="title">
          <el-input
            v-model="form.title"
            maxlength="50"
            show-word-limit
            placeholder="例如：前端技术分享会"
          />
        </el-form-item>

        <el-form-item label="活动日期" prop="date">
          <el-date-picker
            v-model="form.date"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="选择日期"
            :disabled-date="disabledDate"
            style="width: 220px"
          />
        </el-form-item>

        <el-form-item label="活动时间">
          <el-time-picker
            v-model="timeRange"
            is-range
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            format="HH:mm"
            value-format="HH:mm"
            style="width: 320px"
          />
        </el-form-item>

        <el-form-item label="活动地点" prop="place">
          <el-input v-model="form.place" maxlength="40" placeholder="例如：图书馆报告厅" />
        </el-form-item>

        <el-form-item label="人数上限" prop="capacity">
          <el-input-number v-model="form.capacity" :min="1" :max="1000" />
          <span class="hint">报名人数达到上限后自动拦截报名</span>
        </el-form-item>

        <el-form-item label="活动介绍" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="5"
            maxlength="500"
            show-word-limit
            placeholder="介绍一下活动内容、流程、注意事项…"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="submitting" @click="onSubmit">
            提交审核
          </el-button>
          <el-button @click="onReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never" class="list-card">
      <template #header>
        <span class="title">我发布的活动</span>
      </template>
      <el-empty v-if="!loading && !myActivities.length" description="还没有发布过活动" />
      <el-table v-else v-loading="loading" :data="myActivities" size="small">
        <el-table-column prop="title" label="活动名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column prop="place" label="地点" width="150" show-overflow-tooltip />
        <el-table-column label="报名" width="100">
          <template #default="{ row }">
            {{ row.enrolledCount }}/{{ row.capacity }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="statusMeta(row.status).type">
              {{ statusMeta(row.status).text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="170" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="$router.push(`/activity/${row.id}`)">
              详情
            </el-button>
            <el-button
              size="small"
              type="success"
              @click="$router.push(`/manage/enrolls/${row.id}`)"
            >
              名单
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { createActivity, getActivities } from '@/api'
import { statusMeta } from '@/utils/constants'

const router = useRouter()
const formRef = ref()
const submitting = ref(false)
const loading = ref(false)
const myActivities = ref([])
const timeRange = ref([])

const form = reactive({
  title: '',
  date: '',
  place: '',
  capacity: 50,
  description: '',
})

const rules = {
  title: [{ required: true, message: '请输入活动标题', trigger: 'blur' }],
  date: [{ required: true, message: '请选择活动日期', trigger: 'change' }],
  place: [{ required: true, message: '请输入活动地点', trigger: 'blur' }],
  capacity: [{ required: true, message: '请填写人数上限', trigger: 'change' }],
}

function disabledDate(time) {
  return time.getTime() < Date.now() - 24 * 3600 * 1000
}

async function onSubmit() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  submitting.value = true
  try {
    await createActivity({
      ...form,
      startTime: timeRange.value?.[0] || '',
      endTime: timeRange.value?.[1] || '',
    })
    ElMessage.success('提交成功，请等待系统管理员审核')
    onReset()
    await loadMine()
    router.push('/activities')
  } catch (e) {
    /* 已提示 */
  } finally {
    submitting.value = false
  }
}

function onReset() {
  formRef.value?.resetFields()
  form.title = ''
  form.date = ''
  form.place = ''
  form.capacity = 50
  form.description = ''
  timeRange.value = []
}

async function loadMine() {
  loading.value = true
  try {
    myActivities.value = await getActivities({ mine: true })
  } finally {
    loading.value = false
  }
}

onMounted(loadMine)
</script>

<style scoped>
.publish-page { display: flex; flex-direction: column; gap: 16px; }
.form-card, .list-card { border-radius: 10px; }
.card-head { display: flex; align-items: center; gap: 12px; }
.title { font-weight: 600; }
.form { max-width: 720px; }
.hint { margin-left: 12px; font-size: 12px; color: var(--ink-3); }
</style>