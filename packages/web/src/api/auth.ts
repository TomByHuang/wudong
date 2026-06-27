import request from './request';
import type { LoginInput, LoginResponse, ProfileDTO } from '@wudong/shared';

export const authApi = {
  login: (data: LoginInput) => request.post<any, LoginResponse>('/auth/login', data),
  refresh: (refreshToken: string) => request.post<any, LoginResponse>('/auth/refresh', { refreshToken }),
  profile: () => request.get<any, ProfileDTO>('/auth/profile'),
  logout: () => request.post('/auth/logout'),
};
