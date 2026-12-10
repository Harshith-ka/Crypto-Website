import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    TextInput,
    RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useDispatch, useSelector } from 'react-redux';
import { marketService, Coin } from '../../services/marketService';
import { setCoins, setSortBy, setLoading } from '../../store/slices/marketSlice';
import { RootState } from '../../store';
import { colors, spacing, borderRadius, typography, shadows } from '../../utils/theme';

export default function MarketDashboard({ navigation }: any) {
    const [searchQuery, setSearchQuery] = useState('');
    const [refreshing, setRefreshing] = useState(false);
    const dispatch = useDispatch();
    const { coins, sortBy, isLoading } = useSelector((state: RootState) => state.market);

    useEffect(() => {
        loadCoins();
    }, [sortBy]);

    const loadCoins = async () => {
        dispatch(setLoading(true));
        try {
            const data = await marketService.getCoins(50, sortBy);
            dispatch(setCoins(data));
        } catch (error) {
            console.error('Failed to load coins:', error);
        } finally {
            dispatch(setLoading(false));
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await loadCoins();
        setRefreshing(false);
    };

    const filteredCoins = coins.filter(coin =>
        coin.symbol.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const renderCoin = ({ item }: { item: Coin }) => {
        const isPositive = item.price_change_percent_24h >= 0;

        return (
            <TouchableOpacity
                style={styles.coinCard}
                onPress={() => navigation.navigate('Trading', { coin: item })}
            >
                <View style={styles.coinInfo}>
                    <Text style={styles.coinSymbol}>{item.symbol.replace('USDT', '')}</Text>
                    <Text style={styles.coinVolume}>
                        Vol: ${(item.volume_24h / 1000000).toFixed(2)}M
                    </Text>
                </View>

                <View style={styles.coinPricing}>
                    <Text style={styles.coinPrice}>${item.price.toFixed(2)}</Text>
                    <View style={[styles.changeBadge, { backgroundColor: isPositive ? colors.success + '20' : colors.error + '20' }]}>
                        <Text style={[styles.changeText, { color: isPositive ? colors.success : colors.error }]}>
                            {isPositive ? '+' : ''}{item.price_change_percent_24h.toFixed(2)}%
                        </Text>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search coins..."
                    placeholderTextColor={colors.textMuted}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
            </View>

            {/* Filter Tabs */}
            <View style={styles.filterTabs}>
                {['market_cap', 'volume', 'gainers', 'losers'].map((filter) => (
                    <TouchableOpacity
                        key={filter}
                        style={[styles.filterTab, sortBy === filter && styles.filterTabActive]}
                        onPress={() => dispatch(setSortBy(filter as any))}
                    >
                        <Text style={[styles.filterTabText, sortBy === filter && styles.filterTabTextActive]}>
                            {filter.replace('_', ' ').toUpperCase()}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Coins List */}
            <FlatList
                data={filteredCoins}
                renderItem={renderCoin}
                keyExtractor={(item) => item.symbol}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
                }
                showsVerticalScrollIndicator={false}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    searchContainer: {
        padding: spacing.md,
    },
    searchInput: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        color: colors.text,
        ...typography.body,
        borderWidth: 1,
        borderColor: colors.border,
    },
    filterTabs: {
        flexDirection: 'row',
        paddingHorizontal: spacing.md,
        marginBottom: spacing.md,
        gap: spacing.sm,
    },
    filterTab: {
        flex: 1,
        paddingVertical: spacing.sm,
        paddingHorizontal: spacing.xs,
        borderRadius: borderRadius.sm,
        backgroundColor: colors.surface,
        alignItems: 'center',
    },
    filterTabActive: {
        backgroundColor: colors.primary,
    },
    filterTabText: {
        ...typography.caption,
        color: colors.textSecondary,
        fontWeight: '600',
    },
    filterTabTextActive: {
        color: colors.text,
    },
    listContent: {
        padding: spacing.md,
        gap: spacing.md,
    },
    coinCard: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        ...shadows.small,
    },
    coinInfo: {
        flex: 1,
    },
    coinSymbol: {
        ...typography.h3,
        color: colors.text,
        marginBottom: spacing.xs,
    },
    coinVolume: {
        ...typography.caption,
        color: colors.textSecondary,
    },
    coinPricing: {
        alignItems: 'flex-end',
    },
    coinPrice: {
        ...typography.body,
        color: colors.text,
        fontWeight: '600',
        marginBottom: spacing.xs,
    },
    changeBadge: {
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.sm,
    },
    changeText: {
        ...typography.caption,
        fontWeight: '600',
    },
});
