<template>
  <div class="mobile-activity-detail">
    <van-loading :loading="loading" type="spinner" />
    <van-empty v-if="!loading && !activity" description="活动不存在" />
    <div class="detail-wrap" v-if="activity">
      <van-card :title="activity.title">
        <template #tags>
          <van-tag :type="getStatusTagType(activity.status)">
            {{ activity.status }}
          </van-tag>
        </template>
      </van-card>
      <van-cell-group inset>
        <van-cell title="所属社团" :value="activity.clubName" />
        <van-cell title="活动时间" :value="activity.date" />
        <van-cell title="活动地点" :value="activity.place" />
        <van-cell title="报名人数" :value="`${activity.enrollCount || 0}/${activity.capacity}`" />
      </van-cell-group>
      <div class="desc-block">
        <h4>活动介绍</h4>
        <p>{{ activity.desc || "暂无介绍" }}</p>
      </div>
      <div class="btn-area">
        <van-button
          type="primary"
          block
          :disabled="isJoinDisabled"
          @click="handleJoin"
        >
          {{ joinBtnText }}
        </van-button>
      </div>
    </div>
  </div>
</template>

<script>
import { showToast } from "vant";
import { useUserStore } from "@/stores/user";
import { getActivityByIdApi } from "@/api/activity";

export default {
  name: "MobileActivityDetail",
  props: {
    activityId: {
      type: [String, Number],
      required: true
    },
    loading: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      activity: null
    };
  },
  setup() {
    const userStore = useUserStore();
    return { userStore };
  },
  computed: {
    isJoinDisabled() {
      if (!this.activity) return true;
      return (
        this.activity.status !== "报名中" ||
        (this.activity.enrollCount || 0) >= this.activity.capacity
      );
    },
    joinBtnText() {
      if (!this.activity) return "";
      if (this.activity.status !== "报名中") return "活动已结束";
      if ((this.activity.enrollCount || 0) >= this.activity.capacity) return "名额已满";
      return "立即报名";
    }
  },
  watch: {
    activityId: {
      handler() {
        this.fetchDetail();
      },
      immediate: true
    }
  },
  methods: {
    async fetchDetail() {
      try {
        this.$emit("update:loading", true);
        const res = await getActivityByIdApi(this.activityId);
        this.activity = res.data;
      } catch (err) {
        console.error(err);
        showToast("获取活动详情失败");
      } finally {
        this.$emit("update:loading", false);
      }
    },
    handleJoin() {
      if (!this.userStore.userId) {
        showToast("请先登录！");
        return;
      }
      this.$emit("submit-join", this.activityId);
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
.mobile-activity-detail {
  background: #f7f8fa;
  min-height: 100%;
  padding-bottom: 30px;
}
.detail-wrap {
  padding: 10px;
}
.desc-block {
  margin: 12px 8px;
  background: #fff;
  padding: 12px;
  border-radius: 8px;
}
.desc-block h4 {
  margin: 0 0 8px;
  font-size: 15px;
}
.desc-block p {
  margin: 0;
  font-size: 13px;
  color: #444;
  line-height: 1.6;
}
.btn-area {
  margin-top: 20px;
  padding: 0 10px;
}
</style>
