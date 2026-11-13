<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
  <div class="nf">
    <p class="nf__code">404</p>
    <h1 class="nf__title">这个页面走丢了</h1>
    <p class="nf__desc">链接可能已经失效，或者你输入了一个不存在的地址。</p>
    <van-button type="primary" round @click="router.replace('/')">回到首页</van-button>
  </div>
</template>

<style scoped>
.nf {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 40px 20px;
  background:
    radial-gradient(80% 60% at 50% 0%, #e6f2ec, transparent 70%),
    var(--bg);
  text-align: center;
}

.nf__code {
  font-size: 64px;
  font-weight: 800;
  letter-spacing: -0.04em;
  color: var(--brand);
  line-height: 1;
}

.nf__title {
  font-size: 20px;
  font-weight: 700;
}

.nf__desc {
  font-size: 13px;
  color: var(--ink-3);
  margin-bottom: 12px;
}
</style>
