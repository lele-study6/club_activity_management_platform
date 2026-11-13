<template>
  <div class="mobile-activity-list">
    <van-search
      v-model="searchKeyword"
      placeholder="搜索活动名称"
      @search="onSearch"
    />
    <van-loading :loading="loading" type="spinner" />
    <van-empty v-if="!loading && activityList.length === 0" description="暂无活动" />
    <div class="list-wrap" v-else>
      <van-card
        v-for="item in activityList"
        :key="item.id"
        :title="item.title"
        :desc="`社团：${item.clubName}｜地点：${item.place}`"
        @click="$emit('go-detail', item.id)"
      >
        <template #tags>
          <van-tag :type="getStatusTagType(item.status)">
            {{ item.status }}
          </van-tag>
        </template>
        <template #footer>
          <div class="card-footer">
            <span>时间：{{ item.date }}</span>
            <span>名额：{{ item.enrollCount || 0 }}/{{ item.capacity }}</span>
          </div>
        </template>
      </van-card>
    </div>
  </div>
</template>

<script>
import { showToast } from "vant";
import { getActivityListApi } from "@/api/activity";

export default {
  name: "MobileActivityList",
  props: {
    loading: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      searchKeyword: "",
      activityList: []
    };
  },
  mounted() {
    this.fetchList();
  },
  methods: {
    async fetchList() {
      try {
        this.$emit("update:loading", true);
        const res = await getActivityListApi();
        this.activityList = res.data;
      } catch (err) {
        console.error(err);
        showToast("获取活动列表失败");
      } finally {
        this.$emit("update:loading", false);
      }
    },
    onSearch() {
      if (!this.searchKeyword.trim()) {
        this.fetchList();
        return;
      }
      this.activityList = this.activityList.filter((act) =>
        act.title.includes(this.searchKeyword)
      );
    },
    getStatusTagType(status) {
      if (status === "报名中") return "success";
      if (status === "进行中") return "warning";
      if (status === "已结束") return "default";
      return "primary";
    }
  }
};
</script>

<style scoped>
.mobile-activity-list {
  background-color: #f7f8fa;
  min-height: 100%;
}
.list-wrap {
  padding: 10px;
}
.card-footer {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #666;
}
</style>
