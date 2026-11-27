<!-- src/layout/index.vue -->
<script setup lang="ts">
import { useIdleTimeout } from '@/hooks/useIdleTimeout';

// 30 分钟无操作自动登出
const { isCountingDown, remainingTime } = useIdleTimeout(30 * 60 * 1000);
</script>

<template>
  <div class="layout-container">
    <!-- 倒计时提示条 -->
    <el-alert
      v-if="isCountingDown"
      type="warning"
      :closable="false"
      class="idle-countdown"
    >
      <template #title>
        由于长时间未操作，系统将在 <strong>{{ remainingTime }}</strong> 秒后自动登出，
        <el-button link type="primary" @click="resetTimer">点击继续操作</el-button>
      </template>
    </el-alert>

    <!-- 原有的侧边栏、头部、内容区 -->
    <el-container>
      <el-aside width="200px">
        <Sidebar />
      </el-aside>
      <el-container>
        <el-header>
          <Navbar />
        </el-header>
        <el-main>
          <router-view />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<style scoped lang="scss">
.layout-container {
  width: 100%;
  height: 100vh;
  position: relative;
}

.idle-countdown {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 9999;
  text-align: center;
}
</style>
