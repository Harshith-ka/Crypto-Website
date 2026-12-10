import api from './api';

export interface Competition {
    id: number;
    name: string;
    description?: string;
    competition_type: string;
    status: string;
    initial_balance: number;
    max_leverage: number;
    allowed_symbols?: string;
    start_date: string;
    end_date: string;
    prize_pool: number;
    participant_count: number;
}

export interface ParticipantStats {
    id: number;
    user_id: number;
    username: string;
    current_balance: number;
    total_return: number;
    total_return_percent: number;
    total_trades: number;
    win_rate: number;
    max_drawdown: number;
    sharpe_ratio?: number;
    rank?: number;
}

export interface LeaderboardEntry {
    user_id: number;
    username: string;
    total_return_percent: number;
    total_trades: number;
    win_rate: number;
    global_rank?: number;
    competitions_won: number;
}

export const competitionService = {
    async getCompetitions(status?: string): Promise<Competition[]> {
        const response = await api.get('/competitions', {
            params: { status }
        });
        return response.data;
    },

    async getActiveCompetitions(): Promise<Competition[]> {
        const response = await api.get('/competitions/active');
        return response.data;
    },

    async joinCompetition(competitionId: number): Promise<void> {
        await api.post(`/competitions/${competitionId}/join`);
    },

    async getCompetitionLeaderboard(competitionId: number): Promise<{
        competition_id: number;
        competition_name: string;
        participants: ParticipantStats[];
    }> {
        const response = await api.get(`/competitions/${competitionId}/leaderboard`);
        return response.data;
    },

    async getGlobalLeaderboard(period: 'all_time' | 'weekly' | 'monthly' = 'all_time', limit: number = 100): Promise<{
        period: string;
        entries: LeaderboardEntry[];
    }> {
        const response = await api.get('/competitions/leaderboard/global', {
            params: { period, limit }
        });
        return response.data;
    },
};
