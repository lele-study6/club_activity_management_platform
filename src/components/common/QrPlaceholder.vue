<script>
/**
 * 二维码占位图 —— 选项式 API 写法（Options API）
 *
 * 与 PosterPlaceholder 一起作为“两种 API 风格都用过”的实证。
 * 点阵由 value 字符串派生，保持同样的伪随机算法；对外 props（value / size）不变。
 */
function hashString(str) {
  let hash = 2166136261
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function mulberry32(seed) {
  let a = seed
  return function random() {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export default {
  name: 'QrPlaceholder',
  props: {
    value: { type: String, default: 'club-checkin-code' },
    size: { type: Number, default: 21 },
  },
  computed: {
    /** 根据字符串生成稳定的伪二维码点阵（纯展示占位，不可扫描） */
    cells() {
      const n = this.size
      const random = mulberry32(hashString(this.value))
      const grid = Array.from({ length: n }, () => Array(n).fill(0))

      const drawFinder = (row, col) => {
        for (let r = 0; r < 7; r += 1) {
          for (let c = 0; c < 7; c += 1) {
            const edge = r === 0 || r === 6 || c === 0 || c === 6
            const core = r >= 2 && r <= 4 && c >= 2 && c <= 4
            grid[row + r][col + c] = edge || core ? 1 : 0
          }
        }
      }

      drawFinder(0, 0)
      drawFinder(0, n - 7)
      drawFinder(n - 7, 0)

      for (let r = 0; r < n; r += 1) {
        for (let c = 0; c < n; c += 1) {
          const nearFinder = (r < 8 && c < 8) || (r < 8 && c >= n - 8) || (r >= n - 8 && c < 8)
          if (nearFinder) continue
          grid[r][c] = random() > 0.54 ? 1 : 0
        }
      }

      return grid.flatMap((row, r) =>
        row.map((cell, c) => ({ key: `${r}-${c}`, on: cell === 1 })),
      )
    },
  },
}
</script>

<template>
  <div class="qr">
    <div class="qr__grid" :style="{ gridTemplateColumns: `repeat(${size}, 1fr)` }">
      <span v-for="cell in cells" :key="cell.key" class="qr__cell" :class="{ 'is-on': cell.on }" />
    </div>
    <p class="qr__tip">签到二维码占位</p>
  </div>
</template>

<style scoped>
.qr {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px;
  border-radius: 14px;
  background: #fff;
  border: 1px solid var(--line);
}

.qr__grid {
  display: grid;
  width: 156px;
  height: 156px;
  background: #fff;
}

.qr__cell {
  background: #fff;
}

.qr__cell.is-on {
  background: #12211d;
  border-radius: 1px;
}

.qr__tip {
  font-size: 11px;
  color: var(--ink-3);
  letter-spacing: 0.04em;
}
</style>
