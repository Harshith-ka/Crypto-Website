import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Coin } from '../../services/marketService';

interface MarketState {
    coins: Coin[];
    selectedCoin: Coin | null;
    isLoading: boolean;
    sortBy: 'market_cap' | 'volume' | 'gainers' | 'losers';
}

const initialState: MarketState = {
    coins: [],
    selectedCoin: null,
    isLoading: false,
    sortBy: 'market_cap',
};

const marketSlice = createSlice({
    name: 'market',
    initialState,
    reducers: {
        setCoins: (state, action: PayloadAction<Coin[]>) => {
            state.coins = action.payload;
        },
        setSelectedCoin: (state, action: PayloadAction<Coin | null>) => {
            state.selectedCoin = action.payload;
        },
        updateCoinPrice: (state, action: PayloadAction<{ symbol: string; price: number; change: number }>) => {
            const coin = state.coins.find(c => c.symbol === action.payload.symbol);
            if (coin) {
                coin.price = action.payload.price;
                coin.price_change_percent_24h = action.payload.change;
            }
            if (state.selectedCoin?.symbol === action.payload.symbol) {
                state.selectedCoin.price = action.payload.price;
                state.selectedCoin.price_change_percent_24h = action.payload.change;
            }
        },
        setSortBy: (state, action: PayloadAction<'market_cap' | 'volume' | 'gainers' | 'losers'>) => {
            state.sortBy = action.payload;
        },
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.isLoading = action.payload;
        },
    },
});

export const { setCoins, setSelectedCoin, updateCoinPrice, setSortBy, setLoading } = marketSlice.actions;
export default marketSlice.reducer;
