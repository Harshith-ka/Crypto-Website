import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
    ScrollView
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import assetService, { Asset } from '../../services/assetService';
import { marketService } from '../../services/marketService';

type AssetType = 'indian_stock' | 'us_stock' | 'etf' | 'crypto';

const MultiAssetMarketScreen = ({ navigation, route }: any) => {
    const [selectedType, setSelectedType] = useState<AssetType>('indian_stock');
    const [assets, setAssets] = useState<Asset[]>([]);
    const [topGainers, setTopGainers] = useState<Asset[]>([]);
    const [topLosers, setTopLosers] = useState<Asset[]>([]);
    const [mostActive, setMostActive] = useState<Asset[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [skip, setSkip] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const LIMIT = 20;

    const [marketStatus, setMarketStatus] = useState({
        indian_market_open: false,
        us_market_open: false,
        crypto_market_open: true
    });

    useEffect(() => {
        loadAssets(true);
        loadMarketStatus();
        loadTopMovers();
    }, [selectedType]);

    const loadTopMovers = async () => {
        if (selectedType === 'indian_stock' || selectedType === 'us_stock') {
            try {
                const [gainers, losers, active] = await Promise.all([
                    assetService.getTopGainers(10),
                    assetService.getTopLosers(10),
                    assetService.getMostActive(10)
                ]);
                setTopGainers(gainers);
                setTopLosers(losers);
                setMostActive(active);
            } catch (error) {
                console.error('Error loading top movers:', error);
            }
        } else {
            setTopGainers([]);
            setTopLosers([]);
            setMostActive([]);
        }
    };

    const loadAssets = async (reset = false) => {
        if (loadingMore) return;
        if (!reset && !hasMore) return;

        try {
            if (reset) {
                setLoading(true);
                setSkip(0);
            } else {
                setLoadingMore(true);
            }

            const currentSkip = reset ? 0 : skip;
            let data: Asset[] = [];

            switch (selectedType) {
                case 'indian_stock':
                    data = await assetService.getIndianStocks(currentSkip, LIMIT);
                    break;
                case 'us_stock':
                    data = await assetService.getUSStocks(currentSkip, LIMIT);
                    break;
                case 'etf':
                    data = await assetService.getETFs(currentSkip, LIMIT);
                    break;
                case 'crypto':
                    // Crypto usually has a different pagination or is limited
                    if (reset) {
                        const cryptoData = await marketService.getCoins(50);
                        data = cryptoData.map(coin => ({
                            symbol: coin.symbol,
                            name: coin.symbol,
                            current_price: coin.price,
                            price_change_24h: coin.price_change_percent_24h,
                            volume_24h: coin.volume_24h,
                            market_cap: 0,
                            currency: 'USD',
                            asset_type: 'crypto'
                        }));
                        setHasMore(false); // Disable infinite scroll for crypto
                    }
                    break;
            }

            if (reset) {
                setAssets(data);
            } else {
                setAssets(prev => [...prev, ...data]);
            }

            setSkip(currentSkip + LIMIT);
            setHasMore(data.length === LIMIT); // If we got less than LIMIT, we reached the end

        } catch (error) {
            console.error('Error loading assets:', error);
        } finally {
            setLoading(false);
            setLoadingMore(false);
            setRefreshing(false);
        }
    };

    const handleLoadMore = () => {
        if (!loading && !loadingMore && hasMore && selectedType !== 'crypto') {
            loadAssets(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadAssets(true);
        loadMarketStatus();
        loadTopMovers();
    };

    const loadMarketStatus = async () => {
        try {
            const status = await assetService.getMarketStatus();
            setMarketStatus(status);
        } catch (error) {
            console.error('Error loading market status:', error);
        }
    };

    const isMarketOpen = () => {
        switch (selectedType) {
            case 'indian_stock':
                return marketStatus.indian_market_open;
            case 'us_stock':
            case 'etf':
                return marketStatus.us_market_open;
            default:
                return marketStatus.crypto_market_open;
        }
    };

    const renderAssetCard = ({ item }: { item: Asset }) => {
        const isPositive = item.price_change_24h >= 0;

        return (
            <TouchableOpacity
                style={styles.assetCard}
                activeOpacity={0.8}
                onPress={() => navigation.navigate('Trading', { coin: item })}
            >
                <View style={styles.assetInfo}>
                    <Text style={styles.symbol}>{item.symbol}</Text>
                    <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                    {item.exchange && (
                        <Text style={styles.exchange}>{item.exchange}</Text>
                    )}
                </View>

                <View style={styles.priceInfo}>
                    <Text style={styles.price}>
                        {item.currency === 'INR' ? '₹' : '$'}{item.current_price.toLocaleString()}
                    </Text>
                    <View style={[styles.changeBadge, { backgroundColor: isPositive ? '#4CAF50' : '#f44336' }]}>
                        <Ionicons
                            name={isPositive ? 'trending-up' : 'trending-down'}
                            size={12}
                            color="#fff"
                        />
                        <Text style={styles.changeText}>
                            {isPositive ? '+' : ''}{item.price_change_24h.toFixed(2)}%
                        </Text>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    const renderTypeButton = (type: AssetType, label: string, icon: string) => (
        <TouchableOpacity
            style={[styles.typeButton, selectedType === type && styles.typeButtonActive]}
            onPress={() => setSelectedType(type)}
        >
            <Ionicons
                name={icon as any}
                size={20}
                color={selectedType === type ? '#fff' : '#666'}
            />
            <Text style={[styles.typeButtonText, selectedType === type && styles.typeButtonTextActive]}>
                {label}
            </Text>
        </TouchableOpacity>
    );

    const renderSectionHeader = (title: string, color: string) => (
        <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color }]}>{title}</Text>
        </View>
    );

    const renderHorizontalCard = ({ item }: { item: Asset }) => {
        const isPositive = item.price_change_24h >= 0;
        return (
            <TouchableOpacity
                style={styles.horizontalCard}
                onPress={() => navigation.navigate('Trading', { coin: item })}
            >
                <Text style={styles.horizontalSymbol}>{item.symbol}</Text>
                <Text style={[styles.horizontalPrice, { color: isPositive ? '#4CAF50' : '#f44336' }]}>
                    {item.currency === 'INR' ? '₹' : '$'}{item.current_price.toLocaleString()}
                </Text>
                <Text style={[styles.horizontalChange, { color: isPositive ? '+' : '' }]}>
                    {isPositive ? '+' : ''}{item.price_change_24h.toFixed(2)}%
                </Text>
            </TouchableOpacity>
        );
    };

    const renderFooter = () => {
        if (!loadingMore) return null;
        return (
            <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color="#2196F3" />
            </View>
        );
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <LinearGradient colors={['#1a237e', '#0d47a1']} style={styles.header}>
                <Text style={styles.headerTitle}>Stock & ETF Market</Text>
                <View style={styles.marketStatusContainer}>
                    <View style={[styles.statusDot, { backgroundColor: isMarketOpen() ? '#4CAF50' : '#f44336' }]} />
                    <Text style={styles.marketStatusText}>
                        {isMarketOpen() ? 'Market Open' : 'Market Closed'}
                    </Text>
                </View>
            </LinearGradient>

            {/* Competition Mode Banner */}
            {route.params?.competition && (
                <View style={{ backgroundColor: '#FFD700' + '20', padding: 10, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 5 }}>
                    <Ionicons name="trophy" size={20} color="#FFD700" />
                    <Text style={{ color: '#DAA520', fontWeight: 'bold' }}>
                        Trading in: {route.params.competition.name}
                    </Text>
                </View>
            )}

            {/* Asset Type Selector - Stocks First */}
            <View style={styles.typeSelectorContainer}>
                {renderTypeButton('indian_stock', 'Indian', 'business')}
                {renderTypeButton('us_stock', 'US', 'flag')}
                {renderTypeButton('etf', 'ETFs', 'trending-up')}
                {renderTypeButton('crypto', 'Crypto', 'logo-bitcoin')}
            </View>

            {/* Asset List Content */}
            {loading && !refreshing ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#2196F3" />
                </View>
            ) : (
                <ScrollView
                    style={styles.container}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }
                >
                    {(selectedType === 'indian_stock' || selectedType === 'us_stock') ? (
                        <View style={styles.moversSection}>
                            {topGainers.length > 0 && (
                                <>
                                    {renderSectionHeader('Top Gainers', '#4CAF50')}
                                    <FlatList
                                        horizontal
                                        data={topGainers}
                                        renderItem={renderHorizontalCard}
                                        keyExtractor={(item) => `gainer-${item.symbol}`}
                                        showsHorizontalScrollIndicator={false}
                                        contentContainerStyle={styles.horizontalList}
                                    />
                                </>
                            )}

                            {topLosers.length > 0 && (
                                <>
                                    {renderSectionHeader('Top Losers', '#f44336')}
                                    <FlatList
                                        horizontal
                                        data={topLosers}
                                        renderItem={renderHorizontalCard}
                                        keyExtractor={(item) => `loser-${item.symbol}`}
                                        showsHorizontalScrollIndicator={false}
                                        contentContainerStyle={styles.horizontalList}
                                    />
                                </>
                            )}

                            {mostActive.length > 0 && (
                                <>
                                    {renderSectionHeader('Most Active', '#2196F3')}
                                    <View style={styles.activeList}>
                                        {mostActive.map((item) => (
                                            <TouchableOpacity
                                                key={`active-${item.symbol}`}
                                                style={styles.assetCard}
                                                onPress={() => navigation.navigate('Trading', { coin: item })}
                                            >
                                                <View style={styles.assetInfo}>
                                                    <Text style={styles.symbol}>{item.symbol}</Text>
                                                    <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                                                </View>
                                                <View style={styles.priceInfo}>
                                                    <Text style={styles.price}>
                                                        {item.currency === 'INR' ? '₹' : '$'}{item.current_price.toLocaleString()}
                                                    </Text>
                                                    <Text style={[styles.changeTextSmall, { color: item.price_change_24h >= 0 ? '#4CAF50' : '#f44336' }]}>
                                                        {item.price_change_24h >= 0 ? '+' : ''}{item.price_change_24h.toFixed(2)}%
                                                    </Text>
                                                </View>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                </>
                            )}

                            <View style={styles.divider} />
                            <Text style={styles.allStocksTitle}>All {selectedType === 'indian_stock' ? 'Indian' : 'US'} Stocks</Text>
                            <View style={styles.activeList}>
                                {assets.map((item) => (
                                    <React.Fragment key={`all-${item.symbol}`}>
                                        {renderAssetCard({ item })}
                                    </React.Fragment>
                                ))}
                            </View>

                            {hasMore && (
                                <TouchableOpacity
                                    style={styles.loadMoreBtn}
                                    onPress={handleLoadMore}
                                    disabled={loadingMore}
                                >
                                    {loadingMore ? (
                                        <ActivityIndicator size="small" color="#2196F3" />
                                    ) : (
                                        <Text style={styles.loadMoreText}>Load More</Text>
                                    )}
                                </TouchableOpacity>
                            )}
                        </View>
                    ) : (
                        <View style={styles.listContent}>
                            {assets.map((item) => (
                                <React.Fragment key={`other-${item.symbol}`}>
                                    {renderAssetCard({ item })}
                                </React.Fragment>
                            ))}
                        </View>
                    )}
                </ScrollView>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    header: {
        padding: 20,
        paddingTop: 40,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
    },
    marketStatusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
        gap: 8,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    marketStatusText: {
        fontSize: 14,
        color: '#fff',
        opacity: 0.9,
    },
    typeSelectorContainer: {
        flexDirection: 'row',
        padding: 15,
        gap: 10,
        backgroundColor: '#fff',
    },
    typeButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderRadius: 10,
        backgroundColor: '#f5f5f5',
        gap: 5,
    },
    typeButtonActive: {
        backgroundColor: '#2196F3',
    },
    typeButtonText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#666',
    },
    typeButtonTextActive: {
        color: '#fff',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        padding: 15,
    },
    assetCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 10,
        marginBottom: 10,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    assetInfo: {
        flex: 1,
    },
    symbol: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    name: {
        fontSize: 12,
        color: '#666',
        marginTop: 2,
    },
    exchange: {
        fontSize: 10,
        color: '#999',
        marginTop: 2,
    },
    priceInfo: {
        alignItems: 'flex-end',
    },
    price: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
    },
    changeBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 5,
        marginTop: 5,
        gap: 3,
    },
    changeText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#fff',
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 50,
    },
    emptyText: {
        fontSize: 16,
        color: '#999',
        marginTop: 10,
    },
    footerLoader: {
        paddingVertical: 20,
        alignItems: 'center',
    },
    moversSection: {
        padding: 15,
        paddingTop: 0,
    },
    activeList: {
        marginBottom: 20,
    },
    changeTextSmall: {
        fontSize: 12,
        fontWeight: 'bold',
        marginTop: 2,
    },
    loadMoreBtn: {
        backgroundColor: '#fff',
        paddingVertical: 12,
        alignItems: 'center',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#e0e0e0',
        marginBottom: 30,
    },
    loadMoreText: {
        fontSize: 14,
        color: '#2196F3',
        fontWeight: 'bold',
    },
    sectionHeader: {
        marginBottom: 10,
        marginTop: 15,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    horizontalList: {
        paddingBottom: 10,
    },
    horizontalCard: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 10,
        marginRight: 10,
        width: 140,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    horizontalSymbol: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 5,
    },
    horizontalPrice: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 2,
    },
    horizontalChange: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    divider: {
        height: 1,
        backgroundColor: '#e0e0e0',
        marginVertical: 20,
    },
    allStocksTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 15,
    },
});

export default MultiAssetMarketScreen;
