<script setup>
import { computed } from 'vue'

const props = defineProps({
  /** 快捷类型：empty 无数据 / search 搜索无果 / error 加载失败 / network 断网 */
  type: { type: String, default: 'empty' },
  /** 也可直接传图片名或 URL，优先级高于 type */
  image: { type: String, default: '' },
  description: { type: String, default: '' },
  actionText: { type: String, default: '' },
  fill: { type: Boolean, default: false },
})

const emit = defineEmits(['action'])

const IMAGE_MAP = { empty: 'default', search: 'search', error: 'error', network: 'network' }

const imageName = computed(() => props.image || IMAGE_MAP[props.type] || 'default')
const descText = computed(() =>
  props.description ||
  ({ empty: '暂无数据', search: '没有找到相关内容', error: '加载失败，请稍后重试', network: '网络似乎断开了' }[props.type] ||
    '暂无数据'),
)
const canAction = computed(() => Boolean(props.actionText))
</script>

<template>
  <div class="empty-state" :class="{ 'is-fill': fill }">
    <van-empty :image="imageName" :description="descText">
      <slot />
      <template v-if="canAction">
        <van-button size="small" type="primary" plain class="empty-action" @click="emit('action')">
          {{ actionText }}
        </van-button>
      </template>
    </van-empty>
  </div>
</template>

<style scoped>
.empty-state { padding: 24px 16px; }
.empty-state.is-fill {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
}
.empty-action { margin-top: 12px; }
:deep(.van-empty__image) { width: 120px; height: 120px; }
</style>

