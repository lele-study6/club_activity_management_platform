<template>
  <div class="mobile-demo-page">
    <h2 style="text-align:center;margin-top:20px">学生移动端演示（Vant）</h2>
    <MobileShell>
      <MobileActivityList
        :loading="listLoading"
        @update:loading="listLoading = $event"
        @go-detail="goDetail"
      />
    </MobileShell>
  </div>
</template>

<script>
import MobileShell from "@/components/MobileShell.vue";
import MobileActivityList from "@/views/mobile/MobileActivityList.vue";
import MobileActivityDetail from "@/views/mobile/MobileActivityDetail.vue";

export default {
  name: "MobileDemo",
  components: { MobileShell, MobileActivityList, MobileActivityDetail },
  data() {
    return {
      listLoading: false
    };
  },
  methods: {
    goDetail(id) {
      this.$router.push(`/mobile/activity/${id}`);
    }
  }
};
</script>
