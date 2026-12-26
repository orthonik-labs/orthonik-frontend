/** ASSUMED request/response shapes. All auth mapping is isolated in this file. */
import { api } from '@/lib/api-client';
import type { User } from '@/types';

export interface Credentials {
  email: string;
  password: string;
}
export interface Registration extends Credentials {
  fullName: string;
}

export const authApi = {
  async login(body: Credentials): Promise<string> {
    const { data } = await api.post<{ accessToken: string }>('/auth/login', body);
    return data.accessToken;
  },
  async register(body: Registration): Promise<void> {
    await api.post('/auth/register', body);
  },
  async logout(): Promise<void> {
    await api.post('/auth/logout');
  },
  async me(): Promise<User> {
    const { data } = await api.get<User>('/auth/me');
    return data;
  },
};
