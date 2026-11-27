// src/hooks/useIdleTimeout.ts
import router from '@/router';
import { useUserStore } from '@/stores/user';
import { ElMessageBox } from 'element-plus';
import { onMounted, onUnmounted, ref } from 'vue';

/**
 * 无操作自动登出 Hook
 * @param timeout 超时时间（毫秒），默认 30 分钟
 */
export function useIdleTimeout(timeout: number = 30 * 60 * 1000) {
  const userStore = useUserStore();
  let timer: ReturnType<typeof setTimeout> | null = null;
  const isCountingDown = ref(false);
  const remainingTime = ref(0);

  const STORAGE_KEY = 'last_active_time';

  // 需要监听的用户交互事件
  const events = [
    'mousedown',
    'mousemove',
    'keydown',
    'scroll',
    'touchstart',
    'click',
  ];

  // 清除定时器
  const clearTimer = () => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  };

  // 重置定时器（用户有操作时调用）
  const resetTimer = () => {
    // 如果已经登出，不再重置
    if (!userStore.token) return;

    // 更新最后活跃时间到 localStorage
    localStorage.setItem(STORAGE_KEY, Date.now().toString());

    clearTimer();
    
    // 如果之前在倒计时，取消倒计时提示
    if (isCountingDown.value) {
      cancelCountdown();
    }

    timer = setTimeout(() => {
      startCountdown();
    }, timeout);
  };

  // 开始倒计时提示（最后 60 秒）
  const startCountdown = () => {
    isCountingDown.value = true;
    remainingTime.value = 60; // 最后 60 秒提示

    const countdownInterval = setInterval(() => {
      remainingTime.value--;

      if (remainingTime.value <= 0) {
        clearInterval(countdownInterval);
        handleLogout();
      }
    }, 1000);
  };

  // 取消倒计时（用户有操作时）
  const cancelCountdown = () => {
    isCountingDown.value = false;
    remainingTime.value = 0;
    // 这里可以关闭提示弹窗，如果用 ElMessageBox 的话需要保存实例
  };

  // 执行登出
  const handleLogout = async () => {
    clearTimer();
    await userStore.logout();
    
    ElMessageBox.alert('由于长时间未操作，系统已自动登出', '提示', {
      confirmButtonText: '重新登录',
      type: 'warning',
      callback: () => {
        router.push('/login');
      },
    });
  };

  // 绑定事件
  const bindEvents = () => {
    events.forEach((event) => {
      window.addEventListener(event, resetTimer);
    });
  };

  // 解绑事件
  const unbindEvents = () => {
    events.forEach((event) => {
      window.removeEventListener(event, resetTimer);
    });
  };

  // 监听其他标签页的活跃状态
  const handleStorageChange = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY && e.newValue) {
      // 其他标签页有操作，重置当前标签页的定时器
      resetTimer();
    }
  };

  onMounted(() => {
    if (userStore.token) {
      bindEvents();
      resetTimer(); // 初始化时启动定时器
      window.addEventListener('storage', handleStorageChange);
    }
  });

  onUnmounted(() => {
    unbindEvents();
    clearTimer();
    window.removeEventListener('storage', handleStorageChange);
  });

  return {
    isCountingDown,
    remainingTime,
    resetTimer,
  };
}
