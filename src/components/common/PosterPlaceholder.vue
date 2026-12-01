<script>
/**
 * 海报占位图 —— 选项式 API 写法（Options API）
 *
 * 题册 T1 要求项目里组合式 API 与选项式 API 都要有实证，
 * 这个组件只由 props 派生三个 computed，逻辑极简，
 * 改成选项式最安全：对外的 props 名（title / clubName / seed / variant）
 * 与模板、样式都没变，调用方无需改动。
 */
export default {
  name: 'PosterPlaceholder',
  props: {
    title: { type: String, default: '活动海报' },
    clubName: { type: String, default: '校园社团' },
    seed: { type: [String, Number], default: 'club' },
    /** hero 详情页大图 | thumb 列表缩略图 */
    variant: { type: String, default: 'hero' },
  },
  computed: {
    /** 由活动 id 派生稳定色相（214~260 的蓝紫区间，与登录页渐变同一色系） */
    hue() {
      const str = String(this.seed)
      let hash = 0
      for (let i = 0; i < str.length; i += 1) hash = (hash * 33 + str.charCodeAt(i)) % 360
      return 214 + (hash % 46)
    },
    style() {
      return {
        '--ph-1': `hsl(${this.hue} 58% 22%)`,
        '--ph-2': `hsl(${this.hue} 64% 36%)`,
        '--ph-3': `hsl(${this.hue + 12} 70% 54%)`,
      }
    },
    mark() {
      return (this.clubName || this.title || '社团').slice(0, 2)
    },
  },
}
</script>

<template>
  <div class="poster" :class="`poster--${variant}`" :style="style">
    <span class="poster__grid" aria-hidden="true"></span>
    <span class="poster__glow" aria-hidden="true"></span>

    <div v-if="variant === 'hero'" class="poster__content">
      <p class="poster__kicker">CAMPUS CLUB EVENT</p>
      <h2 class="poster__title">{{ title }}</h2>
      <p class="poster__club">{{ clubName }}</p>
      <p class="poster__note">默认活动海报 · 社团活动欢迎你</p>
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
