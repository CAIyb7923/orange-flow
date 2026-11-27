import router from '@/router';
import { useUserStore } from '@/stores/user';
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import axios from 'axios';
import { ElMessage, ElMessageBox } from 'element-plus';

// 创建axios实例
const service: AxiosInstance = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    timeout: 10_000,
});

// 是否正在刷新的标记
let isRefreshing = false;

// 重试队列，存放等待刷新 Token 后重新发起的请求
let retryRequests: Array<(token: string) => void> = [];

// 请求拦截器
service.interceptors.request.use(
    (config) => {
        // 从Pinia或localStorage获取token
        const userStore = useUserStore();

        if (userStore.token) {
            config.headers.Authorization = `Bearer ${userStore.token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    },
);

service.interceptors.response.use(
    (response: AxiosResponse) => {
        const { code, data, message } = response.data;

        // 业务成功
        if (code === 200) {
            return data;
        }

        // 业务错误
        ElMessage.error(message || '请求失败');

        return Promise.reject(new Error(message));
    },
    async (error) => {
    const { response, config } = error;
    const userStore = useUserStore();

    // 处理 401 (Token 过期)
    if (response && response.status === 401) {
      // 如果当前请求已经是刷新 Token 的请求，说明 Refresh Token 也过期了，直接登出
      if (config.url.includes('/auth/refresh')) {
        await userStore.logout();
        ElMessageBox.confirm('登录状态已过期，请重新登录', '系统提示', {
          confirmButtonText: '重新登录',
          type: 'warning',
        }).then(() => {
          window.location.reload();
        });
        return Promise.reject(error);
      }

      // 如果正在刷新 Token，将当前请求加入队列等待
      if (isRefreshing) {
        return new Promise((resolve) => {
          retryRequests.push((newToken: string) => {
            config.headers.Authorization = `Bearer ${newToken}`;
            resolve(service(config));
          });
        });
      }

      // 开始刷新 Token
      isRefreshing = true;
      
      try {
        // 调用刷新 Token 接口（注意：这里要用原始 axios，避免拦截器死循环）
        const res = await axios.post(
          `${import.meta.env.VITE_APP_BASE_API}/auth/refresh`,
          { refreshToken: userStore.refreshToken }
        );
        
        const { token, refreshToken } = res.data.data;
        
        // 更新 Store 和 LocalStorage
        userStore.setToken(token, refreshToken);
        
        // 执行队列中的请求
        retryRequests.forEach((cb) => cb(token));
        retryRequests = []; // 清空队列
        
        // 重新发起当前失败的请求
        config.headers.Authorization = `Bearer ${token}`;
        return service(config);
      } catch (refreshError) {
        // 刷新失败，强制登出
        await userStore.logout();
        ElMessage.error('登录状态已失效，请重新登录');
        router.push('/login');
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // 其他错误处理
    const message = response?.data?.message || '网络错误，请稍后重试';
    ElMessage.error(message);
    return Promise.reject(error);
  }
);

// 封装泛型请求方法，确保类型安全
const request = {
    get: <T>(url: string, config?: AxiosRequestConfig): Promise<T> => {
        return service.get(url, config);
    },
    post: <T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
        return service.post(url, data, config);
    },
    put: <T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
        return service.put(url, data, config);
    },
    delete: <T>(url: string, config?: AxiosRequestConfig): Promise<T> => {
        return service.delete(url, config);
    },
};

export default request;
