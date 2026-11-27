// src/directives/permission.ts
import { useUserStore } from '@/stores/user';
import type { Directive } from 'vue';

/**
 * v-permission 指令
 * 用法：v-permission="['admin']" 或 v-permission="['order:edit']"
 */
export const permission: Directive = {
  mounted(el, binding) {
    const userStore = useUserStore();
    const { value } = binding;
    
    if (value && value instanceof Array && value.length > 0) {
      const requiredRoles = value as string[];
      const userRoles = userStore.userInfo?.roles || [];
      const userPermissions = userStore.userInfo?.permissions || [];
      
      // 检查角色或权限
      const hasPermission = 
        requiredRoles.some((role) => userRoles.includes(role)) ||
        requiredRoles.some((perm) => userPermissions.includes(perm));
      
      if (!hasPermission) {
        el.parentNode?.removeChild(el);
      }
    } else {
      throw new Error('v-permission 需要传入数组，如 v-permission="[\'admin\']"');
    }
  },
};
