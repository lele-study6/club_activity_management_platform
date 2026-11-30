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
            ref="titleRef"
            v-model="form.title"
            maxlength="50"
            show-word-limit
            placeholder="例如：前端技术分享会（回车跳至下一项）"
            @keyup.enter="handleEnter('title')"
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
          <el-input
            ref="placeRef"
            v-model="form.place"
            maxlength="40"
            placeholder="例如：图书馆报告厅"
            @keyup.enter="handleEnter('place')"
          />
        </el-form-item>

        <el-form-item label="人数上限" prop="capacity">
          <el-input-number ref="capacityRef" v-model="form.capacity" :min="1" :max="1000" @keyup.enter="handleEnter('capacity')" />
          <span class="hint">报名人数达到上限后自动拦截报名</span>
        </el-form-item>

        <el-form-item label="活动海报">
          <div class="poster-upload">
            <el-upload
              action="#"
              :auto-upload="false"
              :show-file-list="false"
              :limit="1"
              accept="image/*"
              :on-change="onPosterChange"
            >
              <div class="poster-preview">
                <img v-if="form.poster" :src="form.poster" alt="活动海报预览" class="poster-img" />
                <div v-else class="poster-empty">
                  <el-icon><Plus /></el-icon>
                  <span>点击上传活动海报</span>
                  <small>支持 JPG / PNG，不超过 2MB；未上传将使用默认海报</small>
                </div>
              </div>
            </el-upload>
            <el-button v-if="form.poster" link type="danger" @click="clearPoster">移除海报</el-button>
          </div>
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
          <el-button type="primary" :loading="submitting" @click="onSubmit">提交审核</el-button>
          <el-button @click="onReset">重置</el-button>
          <span class="shortcut-hint">Enter 逐项填写并提交，ESC 清空表单</span>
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
            <el-button size="small" @click="$router.push(`/activity/${row.id}`)">详情</el-button>
            <el-button size="small" type="success" @click="$router.push(`/manage/enrolls/${row.id}`)">名单</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card shadow="never" class="list-card college-card">
      <template #header>
        <div class="card-head">
          <span class="title">{{ listTitle }}</span>
          <el-radio-group v-model="scope" size="small">
            <el-radio-button value="all">全校</el-radio-button>
            <el-radio-button value="college">本学院</el-radio-button>
            <el-radio-button value="mine">我发布的</el-radio-button>
          </el-radio-group>
          <el-tag size="small" type="primary" effect="plain">「我发布的」为本人的活动</el-tag>
        </div>
      </template>
      <el-empty
        v-if="!loading && !collegeActivities.length"
        :description="scope === 'mine' ? '你还没有发布过已通过审核的活动' : '暂无已发布的活动'"
      />
      <el-table v-else v-loading="loading" :data="collegeActivities" size="small">
        <el-table-column label="活动名称" min-width="220">
          <template #default="{ row }">
            <div class="activity-name">
              <span>{{ row.title }}</span>
              <el-tag v-if="isMine(row)" size="small" type="success" effect="dark">我发布的</el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="发布学院" width="140">
          <template #default="{ row }">{{ row.college || '校级活动' }}</template>
        </el-table-column>
        <el-table-column label="发布人" width="120">
          <template #default="{ row }">{{ row.publisherName || row.publisher || '-' }}</template>
        </el-table-column>
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="statusMeta(row.status).type">
              {{ statusMeta(row.status).text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="90" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="$router.push(`/activity/${row.id}`)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { createActivity, getActivities } from '@/api'
import { useUserStore } from '@/stores/user'
import { useFormKeys } from '@/composables/useFormKeys'
import { statusMeta, DEFAULT_POSTER } from '@/utils/constants'

const userStore = useUserStore()
const formRef = ref()
const titleRef = ref()
const placeRef = ref()
const capacityRef = ref()
const submitting = ref(false)
const loading = ref(false)
const myActivities = ref([])
const allPublished = ref([])
const timeRange = ref([])
// 系统管理员默认看全校活动；社团管理员默认看本学院活动
const scope = ref(userStore.isAdmin ? 'all' : 'college')

const username = computed(() => userStore.user?.username || '')

const listTitle = computed(() => {
  if (scope.value === 'mine') return '我发布的（已通过审核）'
  if (scope.value === 'all') return '全校已发布的活动'
  return `${userStore.user?.college || '本校'}已发布的活动`
})

const collegeActivities = computed(() => {
  const college = userStore.user?.college
  if (scope.value === 'mine') {
    return allPublished.value.filter((a) => isMine(a))
  }
  if (scope.value === 'college') {
    return allPublished.value.filter(
      (a) => !college || !a.college || a.college === college
    )
  }
  return allPublished.value
})

const form = reactive({
  title: '',
  date: '',
  place: '',
  capacity: 50,
  description: '',
  poster: '',
})

const rules = {
  title: [{ required: true, message: '请输入活动标题', trigger: 'blur' }],
  date: [{ required: true, message: '请选择活动日期', trigger: 'change' }],
  place: [{ required: true, message: '请输入活动地点', trigger: 'blur' }],
  capacity: [{ required: true, message: '请填写人数上限', trigger: 'change' }],
}

const { handleEnter } = useFormKeys({
  refMap: { title: titleRef, place: placeRef, capacity: capacityRef },
  order: ['title', 'place', 'capacity'],
  onSubmit,
  onEscape: onReset,
})

function disabledDate(time) {
  return time.getTime() < Date.now() - 24 * 3600 * 1000
}

function onPosterChange(uploadFile) {
  const raw = uploadFile.raw
  if (!raw) return
  if (!raw.type.startsWith('image/')) {
    ElMessage.error('请上传图片格式的海报')
    return
  }
  if (raw.size > 2 * 1024 * 1024) {
    ElMessage.error('海报大小不能超过 2MB')
    return
  }
  const reader = new FileReader()
  reader.onload = () => {
    form.poster = String(reader.result)
    ElMessage.success('海报已上传')
  }
  reader.onerror = () => ElMessage.error('海报读取失败，请重试')
  reader.readAsDataURL(raw)
}

function clearPoster() {
  form.poster = ''
  ElMessage.info('已移除海报，提交时将使用默认海报图')
}

async function onSubmit() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  submitting.value = true
  try {
    await createActivity({
      ...form,
      poster: form.poster || DEFAULT_POSTER,
      publisher: username.value,
      publisherName: userStore.user?.name || username.value,
      college: userStore.user?.college || '',
      startTime: timeRange.value?.[0] || '',
      endTime: timeRange.value?.[1] || '',
    })
    ElMessage.success('提交成功，请等待系统管理员审核')
    onReset()
    await loadActivities()
  } catch (e) {
    /* 拦截器已提示 */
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
  form.poster = ''
  timeRange.value = []
}

function isMine(row) {
  return row.publisher === username.value
}

async function loadActivities() {
  loading.value = true
  try {
    const [mine, allActivities] = await Promise.all([
      getActivities({ mine: true, publisher: username.value }),
      getActivities(),
    ])
    myActivities.value = mine
    allPublished.value = allActivities.filter((a) =>
      ['signup', 'ongoing', 'ended'].includes(a.status)
    )
  } finally {
    loading.value = false
  }
}

onMounted(loadActivities)
</script>

<style scoped>
.publish-page { display: flex; flex-direction: column; gap: 16px; }
.form-card, .list-card { border-radius: var(--radius); }
.card-head { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.title { font-weight: 600; font-size: 15px; }
.form { max-width: 720px; }
.hint { margin-left: 12px; font-size: 12px; color: var(--text-sub); }
.shortcut-hint { margin-left: 12px; font-size: 12px; color: var(--text-sub); }
.poster-upload { display: flex; align-items: flex-start; gap: 12px; }
.poster-preview {
  width: 260px;
  height: 146px;
  border: 1px dashed var(--line);
  border-radius: var(--radius-sm);
  overflow: hidden;
  background: #fafcff;
}
.poster-img { width: 100%; height: 100%; object-fit: cover; }
.poster-empty {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  color: var(--primary);
  font-size: 13px;
}
.poster-empty small { color: var(--text-sub); font-size: 11px; }
.activity-name { display: flex; align-items: center; gap: 8px; }
.college-card :deep(.el-table__row) { background: #fff; }
</style>
