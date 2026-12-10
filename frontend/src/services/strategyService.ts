import api from './api';

export interface Strategy {
    id: number;
    name: string;
    description?: string;
    strategy_type: string;
    code: string;
    parameters?: any;
    is_active: boolean;
    total_trades: number;
    winning_trades: number;
    total_pnl: number;
    win_rate?: number;
    created_at: string;
}

export interface StrategyTemplate {
    id: string;
    name: string;
    description: string;
    difficulty: string;
    code: string;
}

export interface BacktestResult {
    total_trades: number;
    winning_trades: number;
    losing_trades: number;
    total_return: number;
    max_drawdown: number;
    sharpe_ratio: number;
    equity_curve: number[];
    trades: any[];
}

export const strategyService = {
    async getTemplates(): Promise<StrategyTemplate[]> {
        const response = await api.get('/strategies/templates');
        return response.data;
    },

    async getTemplate(templateId: string): Promise<StrategyTemplate> {
        const response = await api.get(`/strategies/templates/${templateId}`);
        return response.data;
    },

    async validateCode(code: string): Promise<{ valid: boolean; message?: string; error?: string }> {
        const response = await api.post('/strategies/validate', null, {
            params: { code }
        });
        return response.data;
    },

    async createStrategy(data: {
        name: string;
        description?: string;
        strategy_type: string;
        template_id?: string;
        code: string;
        parameters?: any;
    }): Promise<Strategy> {
        const response = await api.post('/strategies', data);
        return response.data;
    },

    async getStrategies(): Promise<Strategy[]> {
        const response = await api.get('/strategies');
        return response.data;
    },

    async getStrategy(strategyId: number): Promise<Strategy> {
        const response = await api.get(`/strategies/${strategyId}`);
        return response.data;
    },

    async updateStrategy(strategyId: number, data: {
        name?: string;
        description?: string;
        code?: string;
        parameters?: any;
        is_active?: boolean;
    }): Promise<Strategy> {
        const response = await api.patch(`/strategies/${strategyId}`, data);
        return response.data;
    },

    async deleteStrategy(strategyId: number): Promise<void> {
        await api.delete(`/strategies/${strategyId}`);
    },

    async runBacktest(data: {
        strategy_id?: number;
        code?: string;
        symbol: string;
        start_date: string;
        end_date: string;
        initial_balance?: number;
    }): Promise<BacktestResult> {
        const response = await api.post('/strategies/backtest', data);
        return response.data;
    },
};
