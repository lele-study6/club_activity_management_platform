<script setup>
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { showFailToast, showSuccessToast } from 'vant'
import PageHeader from '@/components/PageHeader.vue'
import PosterPlaceholder from '@/components/PosterPlaceholder.vue'
import { createActivity } from '@/api/activities'
import { useUserStore } from '@/store/user'
import { dateToPickerValue, formatRange, pickerValueToDate } from '@/utils/format'

const router = useRouter()
const user = useUserStore()

function defaultStart() {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  d.setHours(19, 0, 0, 0)
  return d
}

const pickerValue = ref(dateToPickerValue(defaultStart()))
const showPicker = ref(false)
const minDate = new Date()
const maxDate = new Date(new Date().setMonth(new Date().getMonth() + 6))

const form = reactive({
  title: '',
  place: '',
  capacity: 30,
  desc: '',
})

const startDate = computed(() => pickerValueToDate(pickerValue.value))
const dateText = computed(() => formatRange(startDate.value))
const submitting = ref(false)

function onDateConfirm({ selectedValues }) {
  pickerValue.value = selectedValues
  showPicker.value = false
}

async function submit() {
  if (submitting.value) return
  submitting.value = true
  try {
    await createActivity(
      {
        title: form.title,
        date: startDate.value.toISOString(),
        place: form.place,
        capacity: form.capacity,
        desc: form.desc,
      },
      { role: user.role, club: user.user?.club },
    )
    showSuccessToast('已提交，等待校团委审核')
    router.push('/club')
  } catch (err) {
    showFailToast(err.message || '提交失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="publish">
    <PageHeader
      eyebrow="PUBLISH"
      title="发布活动"
      subtitle="提交后进入校团委审核，审核通过后自动开放报名"
    >
      <template #actions>
        <van-button plain round size="small" @click="router.push('/club')">返回我的活动</van-button>
      </template>
    </PageHeader>

    <div class="publish__grid">
      <div class="publish__form card">
        <div class="publish__form-head">
          <p class="publish__form-title">活动信息</p>
          <span class="publish__required">带 * 为必填</span>
        </div>

        <van-form @submit="submit">
          <van-field
            v-model="form.title"
            name="title"
            label="活动名称"
            placeholder="例如：秋日校园人像摄影工作坊"
            maxlength="40"
            :rules="[{ required: true, message: '请填写活动名称' }]"
          />

          <van-field
            v-model="dateText"
            readonly
            is-link
            name="date"
            label="开始时间"
            @click="showPicker = true"
          />

          <van-field
            v-model="form.place"
            name="place"
            label="活动地点"
            placeholder="例如：东区图书馆前广场"
            maxlength="30"
            :rules="[{ required: true, message: '请填写活动地点' }]"
          />

          <van-field name="capacity" label="报名名额">
            <template #input>
              <div class="capacity">
                <van-stepper v-model="form.capacity" :min="1" :max="500" integer />
                <span class="capacity__hint">人（上限 500）</span>
              </div>
            </template>
          </van-field>

          <van-field
            v-model="form.desc"
            name="desc"
            type="textarea"
            label="活动介绍"
            rows="5"
            autosize
            maxlength="200"
            show-word-limit
            placeholder="写清楚活动内容、集合方式、需要自备的物品等"
          />

          <div class="publish__submit">
            <van-button
              type="primary"
              block
              round
              native-type="submit"
              :loading="submitting"
            >
              提交审核
            </van-button>
            <p class="publish__submit-note">
              提交后状态为「待审核」，可在校团委通过后修改活动信息（本期为演示版，暂未开放编辑）。
            </p>
          </div>
        </van-form>
      </div>

      <aside class="publish__side">
        <p class="publish__side-title">海报占位预览</p>
        <PosterPlaceholder
          :title="form.title || '活动海报预览'"
          :club-name="user.clubName || '校园社团'"
          :seed="form.title || 'preview'"
        />
        <p class="publish__side-note">
          海报由系统自动生成占位图，接入后端后可在同一位置替换为真实海报上传。
        </p>

        <div class="publish__tips">
          <p class="publish__tips-title">发布须知</p>
          <ul>
            <li>活动时间需晚于当前时间 30 分钟。</li>
            <li>名额与场地须与社团报备信息一致。</li>
            <li>审核一般在 1 个工作日内完成。</li>
            <li>涉及校外活动需额外提交安全预案。</li>
          </ul>
        </div>
      </aside>
    </div>

    <van-popup v-model:show="showPicker" position="bottom" round>
      <van-date-picker
        v-model="pickerValue"
        title="选择活动开始时间"
        :columns-type="['year', 'month', 'day', 'hour', 'minute']"
        :min-date="minDate"
        :max-date="maxDate"
        @confirm="onDateConfirm"
        @cancel="showPicker = false"
      />
    </van-popup>
  </div>
</template>

<style scoped>
.publish__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 16px;
  align-items: start;
}

.publish__form {
  padding: 18px 4px 22px;
}

.publish__form-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 0 18px 12px;
}

.publish__form-title {
  font-size: 15px;
  font-weight: 600;
}

.publish__required {
  font-size: 11px;
  color: var(--ink-3);
}

.capacity {
  display: flex;
  align-items: center;
  gap: 10px;
}

.capacity__hint {
  font-size: 12px;
  color: var(--ink-3);
}

.publish__submit {
  padding: 20px 16px 0;
}

.publish__submit-note {
  margin-top: 10px;
  font-size: 11px;
  line-height: 1.7;
  color: var(--ink-3);
}

.publish__side {
  position: sticky;
  top: 28px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.publish__side-title {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-2);
}

.publish__side-note {
  font-size: 11px;
  line-height: 1.7;
  color: var(--ink-3);
}

.publish__tips {
  margin-top: 8px;
  padding: 14px 16px;
  border-radius: var(--radius);
  background: #f7faf8;
  border: 1px solid var(--line);
}

.publish__tips-title {
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--ink-2);
}

.publish__tips ul {
  margin: 0;
  padding-left: 16px;
  font-size: 11px;
  line-height: 1.9;
  color: var(--ink-3);
}

@media (max-width: 1080px) {
  .publish__grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .publish__side {
    position: static;
  }
}
</style>
