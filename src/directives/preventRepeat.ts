// src/directives/preventRepeat.ts
import type { Directive } from 'vue';

/**
 * v-preventRepeat 指令
 * 用法：<el-button v-preventRepeat="1000">提交</el-button>
 * 默认 1 秒内不可重复点击
 */
export const preventRepeat: Directive = {
  mounted(el, binding) {
    const delay = binding.value || 1000;
    let lastClickTime = 0;

    el.addEventListener('click', () => {
      const now = Date.now();
      if (now - lastClickTime < delay) {
        // 阻止事件继续传播
        el.disabled = true;
        setTimeout(() => {
          el.disabled = false;
        }, delay);
      }
      lastClickTime = now;
    });
  },
};
