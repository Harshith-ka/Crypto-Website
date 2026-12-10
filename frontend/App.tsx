import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Provider } from 'react-redux';
import { store } from './src/store';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

// Screens
import LoginScreen from './src/screens/auth/LoginScreen';
import RegisterScreen from './src/screens/auth/RegisterScreen';
import HomeScreen from './src/screens/home/HomeScreen';
import WalletScreen from './src/screens/wallet/WalletScreen';
import MultiAssetMarketScreen from './src/screens/market/MultiAssetMarketScreen';
import TradingScreen from './src/screens/trading/TradingScreen';
import AlgoLabScreen from './src/screens/algo/AlgoLabScreen';
import MyStrategiesScreen from './src/screens/algo/MyStrategiesScreen';
import StrategyEditorScreen from './src/screens/algo/StrategyEditorScreen';
import CompetitionScreen from './src/screens/competition/CompetitionScreen';
import CompetitionDetailsScreen from './src/screens/competition/CompetitionDetailsScreen';

// Import colors
import { colors } from './src/utils/theme';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function AuthStack() {
    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: false,
                cardStyle: { backgroundColor: colors.background },
            }}
        >
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
        </Stack.Navigator>
    );
}

function HomeStack() {
    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: false,
            }}
        >
            <Stack.Screen name="Dashboard" component={HomeScreen} />
        </Stack.Navigator>
    );
}

function MarketStack() {
    return (
        <Stack.Navigator
            screenOptions={{
                headerStyle: {
                    backgroundColor: colors.surface,
                    elevation: 0,
                    shadowOpacity: 0,
                    borderBottomWidth: 1,
                    borderBottomColor: colors.border,
                },
                headerTintColor: colors.text,
            }}
        >
            <Stack.Screen name="MultiAssetMarket" component={MultiAssetMarketScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Trading" component={TradingScreen} options={{ title: 'Trading' }} />
        </Stack.Navigator>
    );
}

function AlgoStack() {
    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: false,
            }}
        >
            <Stack.Screen name="AlgoLab" component={AlgoLabScreen} />
            <Stack.Screen name="MyStrategies" component={MyStrategiesScreen} />
            <Stack.Screen name="StrategyEditor" component={StrategyEditorScreen} />
        </Stack.Navigator>
    );
}

function CompetitionStack() {
    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: false,
            }}
        >
            <Stack.Screen name="CompetitionList" component={CompetitionScreen} />
            <Stack.Screen name="CompetitionDetails" component={CompetitionDetailsScreen} />
        </Stack.Navigator>
    );
}

function MainTabs() {
    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: colors.surface,
                    borderTopColor: colors.border,
                    borderTopWidth: 1,
                },
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textSecondary,
            }}
            initialRouteName="Home"
        >
            <Tab.Screen
                name="Home"
                component={HomeStack}
                options={{
                    title: 'Home',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="home" size={size} color={color} />
                    ),
                }}
            />
            <Tab.Screen
                name="Market"
                component={MarketStack}
                options={{
                    title: 'Market',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="bar-chart" size={size} color={color} />
                    ),
                }}
            />
            <Tab.Screen
                name="Competition"
                component={CompetitionStack}
                options={{
                    title: 'Compete',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="trophy" size={size} color={color} />
                    ),
                }}
            />
            <Tab.Screen
                name="Algo"
                component={AlgoStack}
                options={{
                    title: 'Algo Lab',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="code-working" size={size} color={color} />
                    ),
                }}
            />
            <Tab.Screen
                name="Wallet"
                component={WalletScreen}
                options={{
                    title: 'Wallet',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="wallet" size={size} color={color} />
                    ),
                    headerShown: true,
                    headerStyle: {
                        backgroundColor: colors.surface,
                        elevation: 0,
                        shadowOpacity: 0,
                        borderBottomWidth: 1,
                        borderBottomColor: colors.border,
                    },
                    headerTintColor: colors.text,
                }}
            />
        </Tab.Navigator>
    );
}

import { useSelector, useDispatch } from 'react-redux';
import { setUser, clearUser } from './src/store/slices/authSlice';
import { authService } from './src/services/authService';

function RootNavigator() {
    const { isAuthenticated } = useSelector((state: any) => state.auth);
    const dispatch = useDispatch();

    React.useEffect(() => {
        const checkAuth = async () => {
            const isAuth = await authService.isAuthenticated();
            if (isAuth) {
                try {
                    const user = await authService.getProfile();
                    dispatch(setUser(user));
                } catch (e) {
                    console.error('Auth check failed:', e);
                    dispatch(clearUser());
                    authService.logout();
                }
            }
        };
        checkAuth();
    }, [dispatch]);

    return (
        <NavigationContainer>
            <StatusBar style="light" />
            {isAuthenticated ? <MainTabs /> : <AuthStack />}
        </NavigationContainer>
    );
}

export default function App() {
    return (
        <Provider store={store}>
            <RootNavigator />
        </Provider>
    );
}
