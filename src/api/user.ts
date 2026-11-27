import type { LoginParams, LoginResult, UserInfo } from '@/types';
import request from '@/utils/request';

/** 用户登录 */
export const loginApi = (data: LoginParams) => {
  return request.post<LoginResult>('/auth/login', data);
};

/** 获取用户信息 */
export const getUserInfoApi = () => {
  return request.get<UserInfo>('/auth/userinfo');
};

/** 退出登录 */
export const logoutApi = () => {
  return request.post('/auth/logout');
};

/** 刷新 Token */
export const refreshApi = (data: { refreshToken: string }) => {
  // 注意：这个接口不应该携带旧的 Token，或者后端有特殊处理
  return request.post<{ token: string; refreshToken: string }>('/auth/refresh', data);
};
