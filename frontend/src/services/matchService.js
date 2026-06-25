import { api } from './api.js';

export const matchService = {
  async getMyMatches(limit = 20) {
    return api(`/api/matches/me?limit=${limit}`);
  },
};
