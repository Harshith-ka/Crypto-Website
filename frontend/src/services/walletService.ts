import api from './api';

export interface Wallet {
    id: number;
    user_id: number;
    balance: number;
    initial_balance: number;
    paper_money_added: number;
    used_margin: number;
    unrealized_pnl: number;
    realized_pnl: number;
    max_drawdown: number;
    peak_balance: number;
    currency: string;
}

export interface BalanceSummary {
    balance: number;
    available_balance: number;
    used_margin: number;
    total_equity: number;
    unrealized_pnl: number;
    realized_pnl: number;
    paper_money_added: number;
    currency: string;
}

export const walletService = {
    async getWallet(): Promise<Wallet> {
        const response = await api.get('/wallet');
        return response.data;
    },

    async getBalance(): Promise<BalanceSummary> {
        const response = await api.get('/wallet/balance');
        return response.data;
    },

    async addPaperMoney(amount: number): Promise<Wallet> {
        const response = await api.post('/wallet/paper-money', { amount });
        return response.data;
    },

    async resetWallet(keepPaperMoney: boolean = false): Promise<Wallet> {
        const response = await api.post('/wallet/reset', { keep_paper_money: keepPaperMoney });
        return response.data;
    },
};
