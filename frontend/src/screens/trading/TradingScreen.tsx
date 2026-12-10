import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Dimensions,
    ActivityIndicator,
    TextInput,
    Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { marketService, Candlestick } from '../../services/marketService';
import assetService, { Asset } from '../../services/assetService';
import { tradingService } from '../../services/tradingService';
import { colors, spacing, borderRadius, typography, shadows } from '../../utils/theme';

const { width } = Dimensions.get('window');

interface TradingScreenProps {
    route: {
        params: {
            coin: Asset; // Reusing generic Asset type
            competition?: any; // Use proper type if available or keep loose for now to avoid circular deps
        };
    };
}

export default function TradingScreen({ route, navigation }: any) {
    const { coin } = route.params;
    const [candles, setCandles] = useState<Candlestick[]>([]);
    const [interval, setInterval] = useState('1m');
    const [loading, setLoading] = useState(true);
    const [currentPrice, setCurrentPrice] = useState(coin.current_price);
    const [priceChange, setPriceChange] = useState(coin.price_change_24h);
    const [quantity, setQuantity] = useState('');
    const [totalValue, setTotalValue] = useState('0.00');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleQuantityChange = (text: string) => {
        setQuantity(text);
        const qty = parseFloat(text);
        if (!isNaN(qty)) {
            setTotalValue((qty * currentPrice).toFixed(2));
        } else {
            setTotalValue('0.00');
        }
    };

    const handleTrade = async (side: 'BUY' | 'SELL') => {
        const qty = parseFloat(quantity);
        if (isNaN(qty) || qty <= 0) {
            Alert.alert('Error', 'Please enter a valid quantity');
            return;
        }

        setIsSubmitting(true);
        try {
            await tradingService.placeOrder({
                symbol: coin.symbol,
                order_type: 'MARKET',
                side: side,
                quantity: qty,
                competition_id: route.params.competition?.id
            });
            Alert.alert('Success', `Order placed successfully!`);
            setQuantity('');
            setTotalValue('0.00');
        } catch (error: any) {
            Alert.alert('Trade Failed', error.response?.data?.detail || 'An error occurred');
        } finally {
            setIsSubmitting(false);
        }
    };

    useEffect(() => {
        loadCandles();
    }, [interval]);

    const loadCandles = async () => {
        setLoading(true);
        try {
            let data: any[] = [];

            if (coin.asset_type === 'crypto') {
                // Use market service for crypto with CoinGecko/Binance
                // Map '1d' to supported intervals if needed, but marketService handles it
                data = await marketService.getCandlesticks(coin.symbol, interval, 100);
            } else {
                // Use asset service for stocks/ETFs
                // Map interval to Yahoo Finance supported intervals
                // Yahoo supports: 1m, 2m, 5m, 15m, 30m, 60m, 90m, 1h, 1d, 5d, 1wk, 1mo, 3mo
                data = await assetService.getAssetHistory(
                    coin.symbol,
                    '1mo', // Default period
                    interval,
                    coin.exchange
                );
            }

            // Normalize data to Candlestick format
            const normalizedData: Candlestick[] = data.map((item: any) => {
                // Yahoo returns ISO string timestamp, CoinGecko returns unix timestamp
                const timestamp = typeof item.timestamp === 'string'
                    ? new Date(item.timestamp).getTime()
                    : item.timestamp;

                return {
                    timestamp,
                    open: item.open,
                    high: item.high,
                    low: item.low,
                    close: item.close,
                    volume: item.volume
                };
            });

            setCandles(normalizedData);
            if (normalizedData.length > 0) {
                setCurrentPrice(normalizedData[normalizedData.length - 1].close);
            }
        } catch (error) {
            console.error('Failed to load candles:', error);
        } finally {
            setLoading(false);
        }
    };

    const intervals = ['1m', '5m', '15m', '1h', '4h', '1d'];

    const renderSimpleChart = () => {
        if (loading || candles.length === 0) {
            return (
                <View style={styles.chartLoading}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            );
        }

        const maxPrice = Math.max(...candles.map(c => c.high));
        const minPrice = Math.min(...candles.map(c => c.low));
        const priceRange = maxPrice - minPrice;

        return (
            <View style={styles.chartContainer}>
                <View style={styles.chart}>
                    {candles.slice(-30).map((candle, index) => { // Show last 30 candles for better viz
                        const isGreen = candle.close >= candle.open;
                        const bodyHeight = Math.abs(candle.close - candle.open) / (priceRange || 1) * 200;
                        const wickTop = (maxPrice - candle.high) / (priceRange || 1) * 200;
                        const bodyTop = (maxPrice - Math.max(candle.open, candle.close)) / (priceRange || 1) * 200;
                        const barHeight = (candle.high - candle.low) / (priceRange || 1) * 200;

                        return (
                            <View key={index} style={styles.candleContainer}>
                                <View style={[styles.wick, { top: wickTop, height: Math.max(barHeight, 1) }]} />
                                <View
                                    style={[
                                        styles.candleBody,
                                        {
                                            top: bodyTop,
                                            height: Math.max(bodyHeight, 1),
                                            backgroundColor: isGreen ? colors.bullish : colors.bearish,
                                        },
                                    ]}
                                />
                            </View>
                        );
                    })}
                </View>
            </View>
        );
    };

    const getSymbolDisplay = () => {
        if (coin.asset_type === 'crypto') {
            return coin.symbol.includes('USDT') ? coin.symbol.replace('USDT', '/USDT') : `${coin.symbol}/USD`;
        }
        return coin.symbol;
    };

    const getCurrencySymbol = () => {
        return coin.currency === 'INR' ? '₹' : '$';
    };

    return (
        <View style={styles.container}>
            <ScrollView>
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.symbol}>{getSymbolDisplay()}</Text>
                        <Text style={styles.name}>{coin.name}</Text>
                        <Text style={styles.price}>{getCurrencySymbol()}{currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Text>
                        {route.params.competition && (
                            <View style={[styles.changeTag, { backgroundColor: '#FFD700' + '20', marginTop: 5, alignSelf: 'flex-start' }]}>
                                <Text style={[styles.statValue, { color: '#FFD700', fontSize: 12 }]}>
                                    🏆 {route.params.competition.name}
                                </Text>
                            </View>
                        )}
                    </View>
                    <View style={styles.stats}>
                        <Text style={styles.statLabel}>24h Change</Text>
                        <View style={[styles.changeTag, { backgroundColor: priceChange >= 0 ? colors.success + '20' : colors.error + '20' }]}>
                            <Text
                                style={[
                                    styles.statValue,
                                    { color: priceChange >= 0 ? colors.success : colors.error },
                                ]}
                            >
                                {priceChange >= 0 ? '+' : ''}
                                {priceChange.toFixed(2)}%
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Interval Selector */}
                <View style={styles.intervalSelector}>
                    {intervals.map((int) => (
                        <TouchableOpacity
                            key={int}
                            style={[styles.intervalButton, interval === int && styles.intervalButtonActive]}
                            onPress={() => setInterval(int)}
                        >
                            <Text
                                style={[
                                    styles.intervalText,
                                    interval === int && styles.intervalTextActive,
                                ]}
                            >
                                {int}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Simple Chart */}
                {renderSimpleChart()}

                {/* Order Panel */}
                <View style={styles.orderPanel}>
                    <Text style={styles.sectionTitle}>Order Panel</Text>

                    <View style={styles.orderTypeContainer}>
                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Quantity</Text>
                            <TextInput
                                style={styles.input}
                                value={quantity}
                                onChangeText={handleQuantityChange}
                                keyboardType="numeric"
                                placeholder="0.00"
                                placeholderTextColor={colors.textMuted}
                            />
                        </View>
                        <View style={styles.priceRow}>
                            <Text style={styles.label}>Total Value</Text>
                            <Text style={styles.value}>{getCurrencySymbol()}{totalValue}</Text>
                        </View>
                    </View>

                    <View style={styles.orderButtons}>
                        <TouchableOpacity
                            style={[styles.buyButton, isSubmitting && styles.buttonDisabled]}
                            onPress={() => handleTrade('BUY')}
                            disabled={isSubmitting}
                        >
                            <LinearGradient
                                colors={[colors.success, colors.success]}
                                style={styles.orderButtonGradient}
                            >
                                <Text style={styles.orderButtonText}>
                                    {isSubmitting ? '...' : 'BUY'}
                                </Text>
                            </LinearGradient>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.sellButton, isSubmitting && styles.buttonDisabled]}
                            onPress={() => handleTrade('SELL')}
                            disabled={isSubmitting}
                        >
                            <LinearGradient
                                colors={[colors.error, colors.error]}
                                style={styles.orderButtonGradient}
                            >
                                <Text style={styles.orderButtonText}>
                                    {isSubmitting ? '...' : 'SELL'}
                                </Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </View>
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
        padding: spacing.lg,
        backgroundColor: colors.surface,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    symbol: {
        ...typography.h2,
        color: colors.text,
        fontWeight: 'bold',
    },
    name: {
        ...typography.body,
        color: colors.textSecondary,
        marginBottom: spacing.xs,
    },
    price: {
        ...typography.h1,
        color: colors.text,
        marginTop: spacing.xs,
    },
    stats: {
        alignItems: 'flex-end',
        justifyContent: 'center',
    },
    statLabel: {
        ...typography.caption,
        color: colors.textSecondary,
        marginBottom: spacing.xs,
    },
    changeTag: {
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.sm,
    },
    statValue: {
        ...typography.body,
        fontWeight: '700',
    },
    intervalSelector: {
        flexDirection: 'row',
        padding: spacing.md,
        gap: spacing.sm,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    intervalButton: {
        paddingVertical: spacing.xs,
        paddingHorizontal: spacing.md,
        borderRadius: borderRadius.lg,
        backgroundColor: colors.background,
        borderWidth: 1,
        borderColor: colors.border,
    },
    intervalButtonActive: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    intervalText: {
        ...typography.caption,
        color: colors.textSecondary,
        fontWeight: '600',
    },
    intervalTextActive: {
        color: colors.text,
    },
    chartContainer: {
        height: 300,
        backgroundColor: colors.surface,
        padding: spacing.md,
    },
    chart: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 4,
        justifyContent: 'space-between',
    },
    candleContainer: {
        flex: 1,
        position: 'relative',
        height: 250,
    },
    wick: {
        position: 'absolute',
        left: '50%',
        width: 1,
        backgroundColor: colors.textMuted,
        transform: [{ translateX: -0.5 }],
    },
    candleBody: {
        position: 'absolute',
        left: 0,
        right: 0,
        minHeight: 1,
    },
    chartLoading: {
        height: 300,
        justifyContent: 'center',
        alignItems: 'center',
    },
    orderPanel: {
        padding: spacing.lg,
        backgroundColor: colors.surface,
        marginTop: spacing.md,
        paddingBottom: 40,
    },
    sectionTitle: {
        ...typography.h3,
        color: colors.text,
        marginBottom: spacing.lg,
    },
    orderTypeContainer: {
        marginBottom: spacing.lg,
    },
    inputContainer: {
        marginBottom: spacing.md,
    },
    input: {
        backgroundColor: colors.background,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        color: colors.text,
        ...typography.h3,
        marginTop: spacing.xs,
    },
    priceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: spacing.sm,
    },
    label: {
        ...typography.body,
        color: colors.textSecondary,
    },
    value: {
        ...typography.h3,
        color: colors.text,
        fontWeight: '600',
    },
    orderButtons: {
        flexDirection: 'row',
        gap: spacing.md,
    },
    buyButton: {
        flex: 1,
        borderRadius: borderRadius.md,
        overflow: 'hidden',
    },
    sellButton: {
        flex: 1,
        borderRadius: borderRadius.md,
        overflow: 'hidden',
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    orderButtonGradient: {
        paddingVertical: spacing.md,
        alignItems: 'center',
    },
    orderButtonText: {
        ...typography.body,
        color: colors.text,
        fontWeight: '700',
    },
});
