<template>
  <el-row :gutter="16">
    <el-col :xs="24" :sm="6">
      <el-card shadow="never" :body-style="{ padding: '8px' }" class="menu-card">
        <el-menu :default-active="activeMenu" router>
          <el-menu-item index="/center/enrolls">
            <el-icon><Tickets /></el-icon><span>我的报名</span>
          </el-menu-item>
          <el-menu-item index="/center/clubs">
            <el-icon><School /></el-icon><span>我的社团</span>
          </el-menu-item>
        </el-menu>
      </el-card>
    </el-col>
    <el-col :xs="24" :sm="18">
      <router-view />
    </el-col>
  </el-row>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const activeMenu = computed(() => route.path)
</script>

<style scoped>
.menu-card { border-radius: 10px; }
:deep(.el-menu) { border-right: none; }
</style>