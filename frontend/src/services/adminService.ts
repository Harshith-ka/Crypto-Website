import api from './api';

export interface AdminUser {
    id: number;
    user_id: number;
    role: string;
    permissions?: string;
    created_at: string;
}

export interface UserManagement {
    id: number;
    username: string;
    email: string;
    is_active: boolean;
    created_at: string;
    total_trades: number;
    total_pnl: number;
}

export interface SystemStats {
    total_users: number;
    active_users: number;
    total_trades: number;
    total_volume: number;
    active_strategies: number;
    active_competitions: number;
}

export interface ActivityLog {
    id: number;
    user_id?: number;
    action: string;
    resource_type?: string;
    resource_id?: number;
    details?: string;
    created_at: string;
}

export const adminService = {
    async getAllUsers(skip: number = 0, limit: number = 100): Promise<UserManagement[]> {
        const response = await api.get('/admin/users', {
            params: { skip, limit }
        });
        return response.data;
    },

    async getUserDetails(userId: number): Promise<any> {
        const response = await api.get(`/admin/users/${userId}`);
        return response.data;
    },

    async suspendUser(userId: number, reason: string, durationDays?: number): Promise<void> {
        await api.post(`/admin/users/${userId}/suspend`, {
            reason,
            duration_days: durationDays
        });
    },

    async activateUser(userId: number): Promise<void> {
        await api.post(`/admin/users/${userId}/activate`);
    },

    async deleteUser(userId: number): Promise<void> {
        await api.delete(`/admin/users/${userId}`);
    },

    async getSystemStats(): Promise<SystemStats> {
        const response = await api.get('/admin/stats');
        return response.data;
    },

    async getActivityLogs(userId?: number, action?: string, skip: number = 0, limit: number = 100): Promise<ActivityLog[]> {
        const response = await api.get('/admin/activity-logs', {
            params: { user_id: userId, action, skip, limit }
        });
        return response.data;
    },

    async getRecentTrades(limit: number = 50): Promise<any[]> {
        const response = await api.get('/admin/trades/recent', {
            params: { limit }
        });
        return response.data;
    },
};
