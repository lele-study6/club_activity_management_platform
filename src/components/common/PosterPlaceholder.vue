<script setup>
import { computed } from 'vue'

const props = defineProps({
  title: { type: String, default: '活动海报' },
  clubName: { type: String, default: '校园社团' },
  seed: { type: [String, Number], default: 'club' },
  variant: { type: String, default: 'hero' }, // hero | thumb
})

/** 由活动 id 派生稳定色相（146~175 的青绿区间，保证任何 id 都落在绿系，不会跑出蓝/紫） */
const hue = computed(() => {
  const str = String(props.seed)
  let hash = 0
  for (let i = 0; i < str.length; i += 1) hash = (hash * 33 + str.charCodeAt(i)) % 360
  return 146 + (hash % 30)
})

const style = computed(() => ({
  '--ph-1': `hsl(${hue.value} 42% 20%)`,
  '--ph-2': `hsl(${hue.value} 46% 32%)`,
  '--ph-3': `hsl(${hue.value + 14} 40% 46%)`,
}))

const mark = computed(() => (props.clubName || props.title || '社团').slice(0, 2))
</script>

<template>
  <div class="poster" :class="`poster--${variant}`" :style="style">
    <span class="poster__grid" aria-hidden="true"></span>
    <span class="poster__glow" aria-hidden="true"></span>

    <div v-if="variant === 'hero'" class="poster__content">
      <p class="poster__kicker">CAMPUS CLUB EVENT</p>
      <h2 class="poster__title">{{ title }}</h2>
      <p class="poster__club">{{ clubName }}</p>
      <p class="poster__note">海报占位图 · 接入后端后可替换为真实海报</p>
    </div>

    <div v-else class="poster__thumb">
      <span class="poster__mark">{{ mark }}</span>
      <span class="poster__thumb-note">海报占位</span>
    </div>
  </div>
</template>

<style scoped>
.poster {
  position: relative;
  overflow: hidden;
  color: #fff;
  background:
    radial-gradient(120% 90% at 116% -20%, var(--ph-3) 0%, transparent 58%),
    linear-gradient(142deg, var(--ph-2) 0%, var(--ph-1) 100%);
}

.poster__grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(90deg, rgba(255, 255, 255, 0.07) 1px, transparent 1px),
    linear-gradient(rgba(255, 255, 255, 0.07) 1px, transparent 1px);
  background-size: 26px 26px;
  mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.85), transparent 78%);
}

.poster__glow {
  position: absolute;
  width: 150px;
  height: 150px;
  right: -46px;
  bottom: -58px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.42), transparent 68%);
}

/* 详情页大图 */
.poster--hero {
  height: 208px;
  border-radius: 0;
}

.poster__content {
  position: absolute;
  left: 20px;
  right: 20px;
  bottom: 18px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.poster__kicker {
  font-size: 10px;
  letter-spacing: 0.22em;
  opacity: 0.72;
}

.poster__title {
  font-size: 22px;
  line-height: 1.3;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.poster__club {
  font-size: 13px;
  opacity: 0.9;
}

.poster__note {
  margin-top: 6px;
  font-size: 10px;
  opacity: 0.55;
}

/* 列表缩略图 */
.poster--thumb {
  width: 92px;
  height: 92px;
  border-radius: 12px;
  flex: none;
}

.poster__thumb {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 10px;
}

.poster__mark {
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 0.06em;
}

.poster__thumb-note {
  font-size: 9px;
  opacity: 0.6;
  letter-spacing: 0.08em;
}
</style>
