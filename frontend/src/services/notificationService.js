import { api } from './api.js';

export const notificationService = {
  async getAll() {
    return api('/api/notifications');
  },
  async markRead(id) {
    return api(`/api/notifications/${id}/read`, { method: 'POST' });
  },
  async markAllRead() {
    return api('/api/notifications/read-all', { method: 'POST' });
  },
  async remove(id) {
    return api(`/api/notifications/${id}`, { method: 'DELETE' });
  },
};
