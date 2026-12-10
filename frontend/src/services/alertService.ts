import api from './api';

export interface Alert {
    id: number;
    symbol: string;
    alert_type: string;
    status: string;
    target_price?: number;
    price_change_percent?: number;
    rsi_threshold?: number;
    volume_multiplier?: number;
    message?: string;
    is_recurring: boolean;
    created_at: string;
    triggered_at?: string;
    expires_at?: string;
}

export interface Notification {
    id: number;
    title: string;
    message: string;
    notification_type: string;
    is_read: boolean;
    created_at: string;
    read_at?: string;
}

export const alertService = {
    async createAlert(data: {
        symbol: string;
        alert_type: string;
        target_price?: number;
        price_change_percent?: number;
        rsi_threshold?: number;
        volume_multiplier?: number;
        message?: string;
        is_recurring?: boolean;
        expires_at?: string;
    }): Promise<Alert> {
        const response = await api.post('/alerts', data);
        return response.data;
    },

    async getAlerts(status?: string): Promise<Alert[]> {
        const response = await api.get('/alerts', {
            params: { status }
        });
        return response.data;
    },

    async updateAlert(alertId: number, data: {
        status?: string;
        is_recurring?: boolean;
    }): Promise<Alert> {
        const response = await api.patch(`/alerts/${alertId}`, data);
        return response.data;
    },

    async deleteAlert(alertId: number): Promise<void> {
        await api.delete(`/alerts/${alertId}`);
    },

    async getNotifications(unreadOnly: boolean = false): Promise<Notification[]> {
        const response = await api.get('/alerts/notifications', {
            params: { unread_only: unreadOnly }
        });
        return response.data;
    },

    async markNotificationRead(notificationId: number): Promise<void> {
        await api.post(`/alerts/notifications/${notificationId}/read`);
    },

    async markAllRead(): Promise<void> {
        await api.post('/alerts/notifications/mark-all-read');
    },
};
