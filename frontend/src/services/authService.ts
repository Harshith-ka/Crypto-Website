import api from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface RegisterData {
    email: string;
    username: string;
    password: string;
}

export interface LoginData {
    email: string;
    password: string;
}

export interface User {
    id: number;
    email: string;
    username: string;
    rank: number;
    level: number;
    xp: number;
    risk_profile: string;
    total_profit: number;
    total_trades: number;
    winning_trades: number;
    created_at: string;
}

export interface AuthResponse {
    access_token: string;
    refresh_token: string;
    token_type: string;
}

export const authService = {
    async register(data: RegisterData): Promise<User> {
        const response = await api.post('/auth/register', data);
        return response.data;
    },

    async login(data: LoginData): Promise<AuthResponse> {
        const response = await api.post('/auth/login', data);
        const { access_token, refresh_token } = response.data;

        // Store tokens
        await AsyncStorage.setItem('access_token', access_token);
        await AsyncStorage.setItem('refresh_token', refresh_token);

        return response.data;
    },

    async logout(): Promise<void> {
        await AsyncStorage.multiRemove(['access_token', 'refresh_token', 'user']);
    },

    async isAuthenticated(): Promise<boolean> {
        const token = await AsyncStorage.getItem('access_token');
        return !!token;
    },

    async getProfile(): Promise<User> {
        const response = await api.get('/auth/me');
        return response.data;
    },
};
