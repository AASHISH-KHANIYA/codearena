import { api } from './api.js';

export const profileService = {
  async updateProfile(data) {
    return api('/api/auth/profile', { method: 'PATCH', body: data });
  },
  async changePassword(data) {
    return api('/api/auth/password', { method: 'PATCH', body: data });
  },
};
