import axios, { AxiosError } from 'axios';
import { message } from 'antd';
import type { ApiResponse } from '@wudong/shared';

const request = axios.create({
  baseURL: '/api/admin',
  timeout: 15000,
});

// 请求拦截器 — 携带 token
request.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截器 — 统一错误处理
request.interceptors.response.use(
  (response) => {
    const data: ApiResponse = response.data;
    if (data.code !== 0) {
      message.error(data.message || '请求失败');
      // 401 跳转登录
      if (data.code === 401) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
      }
      return Promise.reject(data);
    }
    return data.data as any;
  },
  (error: AxiosError) => {
    message.error('网络错误，请稍后重试');
    return Promise.reject(error);
  },
);

export default request;
