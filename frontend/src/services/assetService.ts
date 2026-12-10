import api from './api';

export interface Asset {
    symbol: string;
    name: string;
    current_price: number;
    price_change_24h: number;
    volume_24h: number;
    market_cap: number;
    currency: string;
    exchange?: string;
    asset_type: 'crypto' | 'indian_stock' | 'us_stock' | 'etf';
}

export interface MarketStatus {
    indian_market_open: boolean;
    us_market_open: boolean;
    crypto_market_open: boolean;
}

class AssetService {
    // Search assets
    async searchAssets(query: string, assetType?: string, limit: number = 20): Promise<Asset[]> {
        const params: any = { query, limit };
        if (assetType) params.asset_type = assetType;

        const response = await api.get('/assets/search', { params });
        return response.data;
    }

    // Get asset data
    async getAssetData(symbol: string, exchange?: string): Promise<Asset> {
        const params: any = {};
        if (exchange) params.exchange = exchange;

        const response = await api.get(`/assets/${symbol}`, { params });
        return response.data;
    }

    // Get historical data
    async getAssetHistory(
        symbol: string,
        period: string = '1mo',
        interval: string = '1d',
        exchange?: string
    ): Promise<any[]> {
        const params: any = { period, interval };
        if (exchange) params.exchange = exchange;

        const response = await api.get(`/assets/${symbol}/history`, { params });
        return response.data;
    }

    // Get Indian stocks
    async getIndianStocks(skip: number = 0, limit: number = 20): Promise<Asset[]> {
        const response = await api.get('/assets/indian-stocks', { params: { skip, limit } });
        return response.data;
    }

    // Get US stocks
    async getUSStocks(skip: number = 0, limit: number = 20): Promise<Asset[]> {
        const response = await api.get('/assets/us-stocks', { params: { skip, limit } });
        return response.data;
    }

    // Get ETFs
    async getETFs(skip: number = 0, limit: number = 20): Promise<Asset[]> {
        const response = await api.get('/assets/etfs', { params: { skip, limit } });
        return response.data;
    }

    // Get custom limit stocks
    async getTopGainers(limit: number = 10): Promise<Asset[]> {
        const response = await api.get('/assets/top-gainers', { params: { limit } });
        return response.data;
    }

    async getTopLosers(limit: number = 10): Promise<Asset[]> {
        const response = await api.get('/assets/top-losers', { params: { limit } });
        return response.data;
    }

    async getMostActive(limit: number = 10): Promise<Asset[]> {
        const response = await api.get('/assets/most-active', { params: { limit } });
        return response.data;
    }

    // Get market status
    async getMarketStatus(): Promise<MarketStatus> {
        const response = await api.get('/assets/market-status');
        return response.data;
    }
}

export default new AssetService();
