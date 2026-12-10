import api from './api';

export interface Order {
    symbol: string;
    order_type: 'MARKET' | 'LIMIT';
    side: 'BUY' | 'SELL';
    quantity: number;
    price?: number;
    leverage?: number;
    stop_loss?: number;
    take_profit?: number;
    trailing_stop?: number;
    competition_id?: number;
}

export interface Trade {
    id: number;
    user_id: number;
    symbol: string;
    side: 'BUY' | 'SELL';
    quantity: number;
    entry_price: number;
    current_price: number;
    pnl: number;
    pnl_percent: number;
    status: 'OPEN' | 'CLOSED';
    opened_at: string;
}

export const tradingService = {
    async placeOrder(order: Order): Promise<Trade> {
        const response = await api.post('/orders', order);
        return response.data;
    },

    async getPositions(): Promise<Trade[]> {
        const response = await api.get('/orders/positions');
        return response.data;
    },

    async closePosition(positionId: number, quantity?: number): Promise<Trade> {
        const response = await api.post(`/orders/positions/${positionId}/close`, { quantity });
        return response.data;
    },

    async getHistory(limit: number = 50): Promise<Trade[]> {
        const response = await api.get('/orders/history', {
            params: { limit }
        });
        return response.data;
    }
};
