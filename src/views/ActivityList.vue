<template>
  <div class="container">
    <h2>社团活动列表</h2>

    <div class="search-bar">
      <el-input v-model="searchKeyword" placeholder="输入活动名称搜索" style="width:320px"></el-input>
    </div>

    <div v-if="loading" class="loading-wrap">加载中……</div>

    <div class="card-wrap" v-else>
      <ActivityCard
        v-for="item in filterList"
        :key="item.id"
        :activity="item"
        @join="onJoin"
        @detail="onDetail"
      >
        <template #header-extra>
          <span style="color:#999;font-size:12px">容量：{{item.current}}/{{item.max}}</span>
        </template>
      </ActivityCard>
    </div>

    <el-dialog v-model="dialogVisible" title="编辑活动">
      <el-form :model="editForm" label-width="80px">
        <el-form-item label="活动名称">
          <el-input v-model="editForm.name"></el-input>
        </el-form-item>
        <el-form-item label="活动描述">
          <el-input v-model="editForm.desc" type="textarea"></el-input>
        </el-form-item>
        <el-form-item label="活动时间">
          <el-input v-model="editForm.time"></el-input>
        </el-form-item>
        <el-form-item label="活动地点">
          <el-input v-model="editForm.place"></el-input>
        </el-form-item>
        <el-form-item label="当前人数">
          <el-input v-model.number="editForm.current"></el-input>
        </el-form-item>
        <el-form-item label="最大人数">
          <el-input v-model.number="editForm.max"></el-input>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="editForm.status">
            <el-option label="报名中" value="报名中"></el-option>
            <el-option label="进行中" value="进行中"></el-option>
            <el-option label="已结束" value="已结束"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitEdit">保存修改</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import ActivityCard from '../components/ActivityCard.vue'

export default {
  components: {
    ActivityCard
  },
  data() {
    return {
      loading: false,
      searchKeyword: '',
      dialogVisible: false,
      editForm: {
        id: null,
        name: '',
        desc: '',
        time: '',
        place: '',
        current: 0,
        max: 0,
        status: ''
      },
      activityList: []
    }
  },
  computed: {
    filterList() {
      if (!this.searchKeyword) return this.activityList
      return this.activityList.filter(item => {
        return item.name.includes(this.searchKeyword)
      })
    }
  },
  mounted() {
    this.getList()
  },
  methods: {
    // 获取全部活动列表
    async getList() {
      this.loading = true
      try {
        const res = await this.$axios.get('/activities')
        this.activityList = res.data
      } catch (err) {
        console.error('获取活动列表失败：', err)
        this.$message.error('活动列表加载失败')
      } finally {
        this.loading = false
      }
    },
    // 报名
    onJoin(act) {
      // 这里交给接口同学统一写 /enrolls 报名接口
      console.log('报名活动', act)
      this.$message.success(`报名：${act.name}`)
    },
    // 跳转详情
    onDetail(act) {
      this.$router.push({
        name: 'ActivityDetail',
        params: { id: act.id }
      })
    },
    // 打开编辑弹窗回填
    openEditDialog(row) {
      this.editForm = { ...row }
      this.dialogVisible = true
    },
    // 提交编辑 PUT
    async submitEdit() {
      try {
        await this.$axios.put(`/activities/${this.editForm.id}`, this.editForm)
        this.$message.success('修改成功')
        this.dialogVisible = false
        // 修改完重新拉取列表刷新页面
        this.getList()
      } catch (err) {
        console.error('修改失败：', err)
        this.$message.error('修改活动失败')
      }
    }
  }
}
</script>

<style scoped>
.container {
  padding: 40px 24px;
}
h2 {
  text-align: center;
  color: #333;
  margin-bottom: 24px;
  font-size: 28px;
}
.search-bar {
  display: flex;
  justify-content: center;
  margin-bottom: 32px;
}
.loading-wrap {
  text-align: center;
  font-size:16px;
  color:#666;
  padding:40px;
}
.card-wrap {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 40px;
  row-gap: 40px;
  justify-content: center;
  max-width: 1200px;
  margin: 0 auto;
}
</style>
