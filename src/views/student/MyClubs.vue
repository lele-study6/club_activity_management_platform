<script setup>
import { onMounted, ref } from 'vue'
import { showFailToast } from 'vant'
import { myClubs } from '@/api/clubs'
import { useUserStore } from '@/store/user'

const user = useUserStore()
const clubs = ref([])
const loading = ref(true)

onMounted(async () => {
  try {
    clubs.value = await myClubs(user.user.id)
  } catch (err) {
    showFailToast(err.message || '社团信息加载失败')
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="clubs">
    <div v-if="loading" class="clubs__loading"><van-loading size="20" /> 加载中…</div>

    <template v-else>
      <article v-for="club in clubs" :key="club.id" class="club">
        <div class="club__head">
          <span class="club__mark">{{ club.short }}</span>
          <div class="club__info">
            <p class="club__name">
              {{ club.name }}
              <span class="club__role" :class="{ 'is-president': club.myRole === 'president' }">
                {{ club.roleLabel }}
              </span>
            </p>
            <p class="club__meta">成立于 {{ club.since }} · {{ club.memberCount }} 名成员</p>
          </div>
        </div>

        <p class="club__desc">{{ club.desc }}</p>

        <div class="club__stats">
          <div><strong>{{ club.activityCount }}</strong><span>活动</span></div>
          <div><strong>{{ club.enrollingCount }}</strong><span>报名中</span></div>
          <div><strong>{{ club.memberCount }}</strong><span>成员</span></div>
        </div>
      </article>

      <van-empty v-if="!clubs.length" description="还没有加入任何社团" />
    </template>
  </div>
</template>

<style scoped>
.clubs__loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 40px 0;
  color: var(--ink-3);
  font-size: 13px;
}

.club {
  padding: 14px;
  margin-bottom: 10px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
}

.club__head {
  display: flex;
  gap: 12px;
  align-items: center;
}

.club__mark {
  width: 44px;
  height: 44px;
  flex: none;
  border-radius: 13px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(140deg, #0f8a6d, #073f33);
}

.club__info {
  flex: 1;
  min-width: 0;
}

.club__name {
  font-size: 15px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.club__role {
  font-size: 10px;
  font-weight: 400;
  color: var(--ink-2);
  background: #eef2f0;
  padding: 2px 8px;
  border-radius: 20px;
}

.club__role.is-president {
  color: #8a5a09;
  background: var(--accent-soft);
}

.club__meta {
  margin-top: 3px;
  font-size: 11px;
  color: var(--ink-3);
}

.club__desc {
  margin-top: 10px;
  font-size: 12px;
  line-height: 1.7;
  color: var(--ink-2);
}

.club__stats {
  display: flex;
  gap: 20px;
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px dashed var(--line);
}

.club__stats div {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.club__stats strong {
  font-size: 15px;
  font-variant-numeric: tabular-nums;
  color: var(--ink);
}

.club__stats span {
  font-size: 10px;
  color: var(--ink-3);
}
</style>
