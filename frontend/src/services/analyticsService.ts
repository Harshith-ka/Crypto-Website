import api from './api';

export interface PerformanceMetrics {
    total_trades: number;
    winning_trades: number;
    losing_trades: number;
    win_rate: number;
    total_pnl: number;
    total_return_percent: number;
    avg_win: number;
    avg_loss: number;
    profit_factor: number;
    max_drawdown: number;
    max_drawdown_percent: number;
    sharpe_ratio?: number;
    sortino_ratio?: number;
}

export interface EquityPoint {
    timestamp: string;
    balance: number;
    pnl: number;
}

export interface TradeStats {
    symbol: string;
    total_trades: number;
    winning_trades: number;
    total_pnl: number;
    win_rate: number;
}

export interface PortfolioSummary {
    current_balance: number;
    initial_balance: number;
    total_return: number;
    total_return_percent: number;
    open_positions: number;
    total_margin_used: number;
    unrealized_pnl: number;
    realized_pnl: number;
    metrics: PerformanceMetrics;
    equity_curve: EquityPoint[];
    top_symbols: TradeStats[];
}

export const analyticsService = {
    async getPortfolioSummary(): Promise<PortfolioSummary> {
        const response = await api.get('/analytics/portfolio');
        return response.data;
    },

    async getMetrics(): Promise<PerformanceMetrics> {
        const response = await api.get('/analytics/metrics');
        return response.data;
    },

    async getEquityCurve(): Promise<EquityPoint[]> {
        const response = await api.get('/analytics/equity-curve');
        return response.data.equity_curve;
    },

    async getSymbolStats(): Promise<TradeStats[]> {
        const response = await api.get('/analytics/symbols');
        return response.data.symbols;
    },
};
