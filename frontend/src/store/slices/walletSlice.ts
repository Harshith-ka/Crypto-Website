import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Wallet, BalanceSummary } from '../../services/walletService';

interface WalletState {
    wallet: Wallet | null;
    balance: BalanceSummary | null;
    isLoading: boolean;
}

const initialState: WalletState = {
    wallet: null,
    balance: null,
    isLoading: false,
};

const walletSlice = createSlice({
    name: 'wallet',
    initialState,
    reducers: {
        setWallet: (state, action: PayloadAction<Wallet>) => {
            state.wallet = action.payload;
        },
        setBalance: (state, action: PayloadAction<BalanceSummary>) => {
            state.balance = action.payload;
        },
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.isLoading = action.payload;
        },
    },
});

export const { setWallet, setBalance, setLoading } = walletSlice.actions;
export default walletSlice.reducer;
