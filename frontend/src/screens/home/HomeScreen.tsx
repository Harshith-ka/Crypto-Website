import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    ActivityIndicator,
    RefreshControl,
    Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store';
import assetService, { Asset } from '../../services/assetService';
import { colors, spacing, borderRadius, typography, shadows } from '../../utils/theme';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }: any) {
    const { user } = useSelector((state: RootState) => state.auth);
    const { balance, wallet } = useSelector((state: RootState) => state.wallet);

    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<Asset[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [trendingAssets, setTrendingAssets] = useState<Asset[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const data = await assetService.getTopGainers(6);
            setTrendingAssets(data);
        } catch (error) {
            console.error('Failed to load home data:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleSearch = async (query: string) => {
        setSearchQuery(query);
        if (query.length > 1) {
            setIsSearching(true);
            try {
                const results = await assetService.searchAssets(query);
                setSearchResults(results);
            } catch (error) {
                console.error('Search failed:', error);
            } finally {
                setIsSearching(false);
            }
        } else {
            setSearchResults([]);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadData();
    };

    const renderPortfolioCard = () => (
        <LinearGradient
            colors={[colors.primary, '#3d5afe']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.portfolioCard}
        >
            <View style={styles.glassBackground} />
            <View style={styles.cardHeader}>
                <View>
                    <Text style={styles.cardLabel}>Total Balance</Text>
                    <Text style={styles.cardBalance}>
                        ₹{(balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </Text>
                </View>
                <View style={styles.userBadge}>
                    <Text style={styles.userInitial}>{user?.username?.[0]?.toUpperCase() || 'U'}</Text>
                </View>
            </View>

            <View style={styles.cardFooter}>
                <View style={styles.statItem}>
                    <Text style={styles.statLabel}>24h P&L</Text>
                    <Text style={[styles.statValue, { color: (wallet?.unrealized_pnl || 0) >= 0 ? '#4CAF50' : '#FF5252' }]}>
                        {(wallet?.unrealized_pnl || 0) >= 0 ? '+' : ''}
                        ₹{(wallet?.unrealized_pnl || 0).toLocaleString()}
                    </Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Level</Text>
                    <Text style={styles.statValue}>{user?.level || 1}</Text>
                </View>
            </View>
        </LinearGradient>
    );

    const renderSearchSection = () => (
        <View style={styles.searchContainer}>
            <View style={styles.searchBar}>
                <Ionicons name="search" size={20} color={colors.textSecondary} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search stocks, crypto, ETFs..."
                    placeholderTextColor={colors.textSecondary}
                    value={searchQuery}
                    onChangeText={handleSearch}
                />
                {searchQuery.length > 0 && (
                    <TouchableOpacity onPress={() => handleSearch('')}>
                        <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
                    </TouchableOpacity>
                )}
            </View>

            {searchQuery.length > 1 && (
                <View style={styles.searchResults}>
                    {isSearching ? (
                        <ActivityIndicator style={{ padding: 20 }} color={colors.primary} />
                    ) : searchResults.length > 0 ? (
                        searchResults.map((item) => (
                            <TouchableOpacity
                                key={item.symbol}
                                style={styles.searchItem}
                                onPress={() => {
                                    setSearchQuery('');
                                    setSearchResults([]);
                                    navigation.navigate('Market', {
                                        screen: 'Trading',
                                        params: { coin: item }
                                    });
                                }}
                            >
                                <View>
                                    <Text style={styles.itemSymbol}>{item.symbol}</Text>
                                    <Text style={styles.itemName}>{item.name}</Text>
                                </View>
                                <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
                            </TouchableOpacity>
                        ))
                    ) : (
                        <Text style={styles.noResultsText}>No results found for "{searchQuery}"</Text>
                    )}
                </View>
            )}
        </View>
    );

    return (
        <ScrollView
            style={styles.container}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
            <View style={styles.header}>
                <View>
                    <Text style={styles.greeting}>Hello, {user?.username || 'Trader'}</Text>
                    <Text style={styles.subGreeting}>Welcome back to your dashboard</Text>
                </View>
                <TouchableOpacity onPress={() => navigation.navigate('Wallet')}>
                    <Ionicons name="notifications-outline" size={24} color={colors.text} />
                </TouchableOpacity>
            </View>

            {renderPortfolioCard()}
            {renderSearchSection()}

            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Trending Now</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Market')}>
                    <Text style={styles.seeAllText}>See All</Text>
                </TouchableOpacity>
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.trendingContainer}
            >
                {loading ? (
                    <ActivityIndicator color={colors.primary} style={{ marginLeft: spacing.lg }} />
                ) : (
                    trendingAssets.map((item) => (
                        <TouchableOpacity
                            key={item.symbol}
                            style={styles.trendingCard}
                            onPress={() => navigation.navigate('Market', {
                                screen: 'Trading',
                                params: { coin: item }
                            })}
                        >
                            <Text style={styles.trendSymbol}>{item.symbol}</Text>
                            <Text style={styles.trendPrice}>
                                {item.currency === 'INR' ? '₹' : '$'}{(item.current_price || 0).toLocaleString()}
                            </Text>
                            <View style={[
                                styles.trendBadge,
                                { backgroundColor: item.price_change_24h >= 0 ? '#4CAF5020' : '#FF525220' }
                            ]}>
                                <Text style={[
                                    styles.trendChange,
                                    { color: item.price_change_24h >= 0 ? '#4CAF50' : '#FF5252' }
                                ]}>
                                    {item.price_change_24h >= 0 ? '+' : ''}{item.price_change_24h.toFixed(2)}%
                                </Text>
                            </View>
                        </TouchableOpacity>
                    ))
                )}
            </ScrollView>

            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Market Insights</Text>
            </View>

            <View style={styles.insightsContainer}>
                <View style={styles.insightCard}>
                    <LinearGradient colors={['#FF980020', '#FF980010']} style={styles.insightGradient}>
                        <Ionicons name="analytics" size={24} color="#FF9800" />
                        <Text style={styles.insightLabel}>Market Sentiment</Text>
                        <Text style={styles.insightValue}>Bullish</Text>
                    </LinearGradient>
                </View>
                <View style={styles.insightCard}>
                    <LinearGradient colors={['#2196F320', '#2196F310']} style={styles.insightGradient}>
                        <Ionicons name="time" size={24} color="#2196F3" />
                        <Text style={styles.insightLabel}>Next Session</Text>
                        <Text style={styles.insightValue}>14h 20m</Text>
                    </LinearGradient>
                </View>
            </View>

            <View style={{ height: 40 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.xl,
        paddingTop: 60,
        marginBottom: spacing.xl,
    },
    greeting: {
        ...typography.h2,
        color: colors.text,
        fontWeight: 'bold',
    },
    subGreeting: {
        ...typography.caption,
        color: colors.textSecondary,
    },
    portfolioCard: {
        marginHorizontal: spacing.xl,
        borderRadius: borderRadius.lg,
        padding: spacing.xl,
        height: 180,
        justifyContent: 'space-between',
        overflow: 'hidden',
        ...shadows.large,
    },
    glassBackground: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '100%',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        opacity: 0.5,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    cardLabel: {
        ...typography.caption,
        color: 'rgba(255, 255, 255, 0.8)',
        marginBottom: 4,
    },
    cardBalance: {
        ...typography.h1,
        color: '#fff',
        fontSize: 32,
        fontWeight: 'bold',
    },
    userBadge: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.3)',
    },
    userInitial: {
        ...typography.h3,
        color: '#fff',
        fontWeight: 'bold',
    },
    cardFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.2)',
        paddingTop: spacing.md,
    },
    statItem: {
        flex: 1,
    },
    statLabel: {
        fontSize: 10,
        color: 'rgba(255, 255, 255, 0.6)',
        textTransform: 'uppercase',
    },
    statValue: {
        ...typography.body,
        color: '#fff',
        fontWeight: 'bold',
        marginTop: 2,
    },
    divider: {
        width: 1,
        height: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        marginHorizontal: spacing.md,
    },
    searchContainer: {
        marginTop: spacing.xl,
        paddingHorizontal: spacing.xl,
        zIndex: 10,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surface,
        borderRadius: borderRadius.md,
        paddingHorizontal: spacing.md,
        height: 50,
        ...shadows.small,
    },
    searchInput: {
        flex: 1,
        marginLeft: spacing.sm,
        color: colors.text,
        ...typography.body,
    },
    searchResults: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.md,
        marginTop: spacing.xs,
        padding: spacing.sm,
        ...shadows.large,
        maxHeight: 300,
    },
    searchItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    itemSymbol: {
        ...typography.body,
        color: colors.text,
        fontWeight: 'bold',
    },
    itemName: {
        fontSize: 10,
        color: colors.textSecondary,
    },
    noResultsText: {
        textAlign: 'center',
        padding: 20,
        color: colors.textSecondary,
        ...typography.caption,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.xl,
        marginTop: spacing.xl,
        marginBottom: spacing.md,
    },
    sectionTitle: {
        ...typography.h3,
        color: colors.text,
        fontWeight: 'bold',
    },
    seeAllText: {
        ...typography.caption,
        color: colors.primary,
        fontWeight: '600',
    },
    trendingContainer: {
        paddingLeft: spacing.xl,
        paddingBottom: spacing.md,
    },
    trendingCard: {
        backgroundColor: colors.surface,
        width: 140,
        padding: spacing.md,
        borderRadius: borderRadius.md,
        marginRight: spacing.md,
        ...shadows.small,
    },
    trendSymbol: {
        ...typography.body,
        color: colors.text,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    trendPrice: {
        ...typography.bodySmall,
        color: colors.textSecondary,
        marginBottom: 8,
    },
    trendBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    trendChange: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    insightsContainer: {
        flexDirection: 'row',
        paddingHorizontal: spacing.xl,
        gap: spacing.md,
    },
    insightCard: {
        flex: 1,
        height: 100,
        borderRadius: borderRadius.md,
        overflow: 'hidden',
        ...shadows.small,
    },
    insightGradient: {
        flex: 1,
        padding: spacing.md,
        justifyContent: 'center',
    },
    insightLabel: {
        fontSize: 10,
        color: colors.textSecondary,
        marginTop: 4,
    },
    insightValue: {
        ...typography.body,
        color: colors.text,
        fontWeight: 'bold',
    },
});
