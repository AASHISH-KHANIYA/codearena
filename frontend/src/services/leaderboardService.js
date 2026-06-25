import { api } from './api.js';

export const leaderboardService = {
  async getLeaderboard(limit = 50) {
    return api(`/api/leaderboard?limit=${limit}`);
  },
};
