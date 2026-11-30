<template>
  <div style="padding:24px" v-if="info">
    <h2>{{ info.name }}</h2>
    <p>活动时间：{{ info.time }}</p>
    <p>活动地点：{{ info.place }}</p>
    <p>最大容量：{{ info.max }}人</p>
    <el-tag :type="tagType">{{ info.status }}</el-tag>
    <br>
    <el-button type="success" style="margin-top:15px" @click="handleEnroll">立即报名</el-button>
    <el-button @click="$router.back()" style="margin-left:10px">返回列表</el-button>
  </div>
</template>

<script>
export default {
  data() {
    return {
      info: null
    }
  },
  computed: {
    tagType() {
      const s = this.info.status
      if(s === '报名中') return 'success'
      if(s === '进行中') return 'info'
      if(s === '已结束') return 'danger'
      return 'warning'
    }
  },
  watch: {
    '$route.params.id' () {
      this.loadDetail()
    }
  },
  mounted() {
    this.loadDetail()
  },
  methods: {
    async loadDetail() {
      const aid = Number(this.$route.params.id)
      try {
        const res = await this.$axios.get(`/activities/${aid}`)
        this.info = res.data
      } catch(err) {
        console.error('获取详情失败', err)
        this.$message.error('活动详情加载失败')
      }
    },
    handleEnroll() {
      console.log('提交报名', this.info)
      this.$message.success('报名成功！')
    }
  }
}
</script>
