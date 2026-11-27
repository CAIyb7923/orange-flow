// src/stores/user.ts
import { getUserInfoApi, loginApi, logoutApi } from '@/api/user';
import { resetRouter } from '@/router';
import type { LoginParams, UserInfo } from '@/types';
import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('CITRUS_FLOW_TOKEN') || '');
  const refreshToken = ref(localStorage.getItem('CITRUS_FLOW_REFRESH_TOKEN') || '');
  const userInfo = ref<UserInfo | null>(null);

  // 设置 Token
  const setToken = (newToken: string, newRefreshToken: string) => {
    token.value = newToken;
    refreshToken.value = newRefreshToken;
    localStorage.setItem('CITRUS_FLOW_TOKEN', newToken);
    localStorage.setItem('CITRUS_FLOW_REFRESH_TOKEN', newRefreshToken);
  };

  // 登录
  const login = async (params: LoginParams) => {
    const res = await loginApi(params);
    setToken(res.token, res.refreshToken);
    return res;
  };

  // 获取用户信息
  const fetchUserInfo = async () => {
    if (!token.value) return;
    const res = await getUserInfoApi();
    userInfo.value = res;
    return res;
  };

  // 登出
  const logout = async () => {
    try {
      await logoutApi();
    } catch(e) {
      console.error(e);
    } finally {
      token.value = '';
      refreshToken.value = '';
      userInfo.value = null;
      localStorage.removeItem('CITRUS_FLOW_TOKEN');
      localStorage.removeItem('CITRUS_FLOW_REFRESH_TOKEN');
      // 重置路由（移除动态添加的路由）
      resetRouter();
    }
  };

  return {
    token,
    refreshToken,
    userInfo,
    setToken,
    login,
    fetchUserInfo,
    logout,
  };
});
