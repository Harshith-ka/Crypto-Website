import api from './api';

export interface Coin {
    symbol: string;
    price: number;
    price_change_24h: number;
    price_change_percent_24h: number;
    volume_24h: number;
    high_24h: number;
    low_24h: number;
    market_cap?: number;
}

export interface Candlestick {
    timestamp: number;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
}

export interface CoinDetails {
    id: string;
    symbol: string;
    name: string;
    description?: string;
    market_cap?: number;
    circulating_supply?: number;
    total_supply?: number;
    max_supply?: number;
    ath?: number;
    ath_date?: string;
    atl?: number;
    atl_date?: string;
}

export const marketService = {
    async getCoins(limit: number = 50, sortBy: string = 'market_cap'): Promise<Coin[]> {
        const response = await api.get('/market/coins', {
            params: { limit, sort_by: sortBy }
        });
        return response.data;
    },

    async getCandlesticks(
        symbol: string,
        interval: string = '1m',
        limit: number = 100
    ): Promise<Candlestick[]> {
        const response = await api.get(`/market/coins/${symbol}/candles`, {
            params: { interval, limit }
        });
        return response.data;
    },

    async getTicker(symbol: string): Promise<Coin> {
        const response = await api.get(`/market/coins/${symbol}/ticker`);
        return response.data;
    },

    async getFundamentals(coinId: string): Promise<CoinDetails> {
        const response = await api.get(`/market/fundamentals/${coinId}`);
        return response.data;
    },

    async searchCoins(query: string): Promise<any> {
        const response = await api.get('/market/search', {
            params: { query }
        });
        return response.data;
    },

    async getTrending(): Promise<any> {
        const response = await api.get('/market/trending');
        return response.data;
    },
};
