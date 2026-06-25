import { api } from './api.js';

export const creditService = {
  async getBalance() {
    return api('/api/credits');
  },
  async getHistory(limit = 20) {
    return api(`/api/credits/history?limit=${limit}`);
  },
};
