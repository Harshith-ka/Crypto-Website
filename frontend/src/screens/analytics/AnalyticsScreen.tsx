import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Dimensions,
    ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { analyticsService, PortfolioSummary } from '../../services/analyticsService';
import { colors, spacing, borderRadius, typography, shadows } from '../../utils/theme';

const { width } = Dimensions.get('window');

export default function AnalyticsScreen() {
    const [portfolio, setPortfolio] = useState<PortfolioSummary | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadPortfolio();
    }, []);

    const loadPortfolio = async () => {
        try {
            const data = await analyticsService.getPortfolioSummary();
            setPortfolio(data);
        } catch (error) {
            console.error('Failed to load portfolio:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    if (!portfolio) {
        return (
            <View style={styles.loadingContainer}>
                <Text style={styles.errorText}>No data available</Text>
            </View>
        );
    }

    const { metrics } = portfolio;

    return (
        <ScrollView style={styles.container}>
            {/* Header */}
            <LinearGradient
                colors={[colors.primary, colors.primary + '99']}
                style={styles.header}
            >
                <Text style={styles.headerTitle}>Portfolio Analytics</Text>
                <Text style={styles.headerBalance}>${portfolio.current_balance.toLocaleString()}</Text>
                <Text style={[
                    styles.headerReturn,
                    { color: portfolio.total_return >= 0 ? colors.success : colors.error }
                ]}>
                    {portfolio.total_return >= 0 ? '+' : ''}${portfolio.total_return.toFixed(2)} ({portfolio.total_return_percent.toFixed(2)}%)
                </Text>
            </LinearGradient>

            {/* Quick Stats */}
            <View style={styles.statsGrid}>
                <View style={styles.statCard}>
                    <Text style={styles.statLabel}>Open Positions</Text>
                    <Text style={styles.statValue}>{portfolio.open_positions}</Text>
                </View>
                <View style={styles.statCard}>
                    <Text style={styles.statLabel}>Margin Used</Text>
                    <Text style={styles.statValue}>${portfolio.total_margin_used.toFixed(0)}</Text>
                </View>
                <View style={styles.statCard}>
                    <Text style={styles.statLabel}>Unrealized PnL</Text>
                    <Text style={[
                        styles.statValue,
                        { color: portfolio.unrealized_pnl >= 0 ? colors.success : colors.error }
                    ]}>
                        ${portfolio.unrealized_pnl.toFixed(2)}
                    </Text>
                </View>
                <View style={styles.statCard}>
                    <Text style={styles.statLabel}>Realized PnL</Text>
                    <Text style={[
                        styles.statValue,
                        { color: portfolio.realized_pnl >= 0 ? colors.success : colors.error }
                    ]}>
                        ${portfolio.realized_pnl.toFixed(2)}
                    </Text>
                </View>
            </View>

            {/* Performance Metrics */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Performance Metrics</Text>

                <View style={styles.metricsGrid}>
                    <View style={styles.metricCard}>
                        <Text style={styles.metricLabel}>Total Trades</Text>
                        <Text style={styles.metricValue}>{metrics.total_trades}</Text>
                    </View>

                    <View style={styles.metricCard}>
                        <Text style={styles.metricLabel}>Win Rate</Text>
                        <Text style={[
                            styles.metricValue,
                            { color: metrics.win_rate >= 50 ? colors.success : colors.error }
                        ]}>
                            {metrics.win_rate.toFixed(1)}%
                        </Text>
                    </View>

                    <View style={styles.metricCard}>
                        <Text style={styles.metricLabel}>Profit Factor</Text>
                        <Text style={[
                            styles.metricValue,
                            { color: metrics.profit_factor >= 1 ? colors.success : colors.error }
                        ]}>
                            {metrics.profit_factor.toFixed(2)}
                        </Text>
                    </View>

                    <View style={styles.metricCard}>
                        <Text style={styles.metricLabel}>Avg Win</Text>
                        <Text style={[styles.metricValue, { color: colors.success }]}>
                            ${metrics.avg_win.toFixed(2)}
                        </Text>
                    </View>

                    <View style={styles.metricCard}>
                        <Text style={styles.metricLabel}>Avg Loss</Text>
                        <Text style={[styles.metricValue, { color: colors.error }]}>
                            ${metrics.avg_loss.toFixed(2)}
                        </Text>
                    </View>

                    <View style={styles.metricCard}>
                        <Text style={styles.metricLabel}>Max Drawdown</Text>
                        <Text style={[styles.metricValue, { color: colors.error }]}>
                            {metrics.max_drawdown_percent.toFixed(2)}%
                        </Text>
                    </View>
                </View>

                {/* Advanced Metrics */}
                {(metrics.sharpe_ratio || metrics.sortino_ratio) && (
                    <View style={styles.advancedMetrics}>
                        {metrics.sharpe_ratio && (
                            <View style={styles.advancedMetricCard}>
                                <Text style={styles.metricLabel}>Sharpe Ratio</Text>
                                <Text style={styles.metricValue}>{metrics.sharpe_ratio.toFixed(2)}</Text>
                                <Text style={styles.metricHint}>Risk-adjusted return</Text>
                            </View>
                        )}

                        {metrics.sortino_ratio && (
                            <View style={styles.advancedMetricCard}>
                                <Text style={styles.metricLabel}>Sortino Ratio</Text>
                                <Text style={styles.metricValue}>{metrics.sortino_ratio.toFixed(2)}</Text>
                                <Text style={styles.metricHint}>Downside risk-adjusted</Text>
                            </View>
                        )}
                    </View>
                )}
            </View>

            {/* Top Symbols */}
            {portfolio.top_symbols.length > 0 && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Top Performing Symbols</Text>
                    {portfolio.top_symbols.slice(0, 5).map((symbol, index) => (
                        <View key={symbol.symbol} style={styles.symbolCard}>
                            <View style={styles.symbolHeader}>
                                <Text style={styles.symbolName}>#{index + 1} {symbol.symbol.replace('USDT', '')}</Text>
                                <Text style={[
                                    styles.symbolPnl,
                                    { color: symbol.total_pnl >= 0 ? colors.success : colors.error }
                                ]}>
                                    ${symbol.total_pnl.toFixed(2)}
                                </Text>
                            </View>
                            <View style={styles.symbolStats}>
                                <Text style={styles.symbolStat}>Trades: {symbol.total_trades}</Text>
                                <Text style={styles.symbolStat}>Win Rate: {symbol.win_rate.toFixed(1)}%</Text>
                            </View>
                        </View>
                    ))}
                </View>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background,
    },
    errorText: {
        ...typography.body,
        color: colors.textSecondary,
    },
    header: {
        padding: spacing.xl,
        paddingTop: spacing.xxl,
        alignItems: 'center',
    },
    headerTitle: {
        ...typography.h3,
        color: colors.text + 'CC',
        marginBottom: spacing.sm,
    },
    headerBalance: {
        ...typography.h1,
        fontSize: 36,
        color: colors.text,
        marginBottom: spacing.xs,
    },
    headerReturn: {
        ...typography.h3,
        fontWeight: '600',
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        padding: spacing.md,
        gap: spacing.md,
    },
    statCard: {
        flex: 1,
        minWidth: (width - spacing.md * 3) / 2,
        backgroundColor: colors.surface,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        ...shadows.small,
    },
    statLabel: {
        ...typography.caption,
        color: colors.textSecondary,
        marginBottom: spacing.xs,
    },
    statValue: {
        ...typography.h3,
        color: colors.text,
    },
    section: {
        padding: spacing.lg,
    },
    sectionTitle: {
        ...typography.h3,
        color: colors.text,
        marginBottom: spacing.md,
    },
    metricsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.md,
    },
    metricCard: {
        flex: 1,
        minWidth: (width - spacing.lg * 2 - spacing.md * 2) / 3,
        backgroundColor: colors.surface,
        borderRadius: borderRadius.sm,
        padding: spacing.md,
        alignItems: 'center',
    },
    metricLabel: {
        ...typography.caption,
        color: colors.textSecondary,
        marginBottom: spacing.xs,
        textAlign: 'center',
    },
    metricValue: {
        ...typography.h3,
        color: colors.text,
    },
    advancedMetrics: {
        flexDirection: 'row',
        gap: spacing.md,
        marginTop: spacing.md,
    },
    advancedMetricCard: {
        flex: 1,
        backgroundColor: colors.surface,
        borderRadius: borderRadius.md,
        padding: spacing.lg,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.primary + '40',
    },
    metricHint: {
        ...typography.caption,
        color: colors.textMuted,
        marginTop: spacing.xs,
    },
    symbolCard: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        marginBottom: spacing.sm,
        ...shadows.small,
    },
    symbolHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    symbolName: {
        ...typography.body,
        color: colors.text,
        fontWeight: '600',
    },
    symbolPnl: {
        ...typography.body,
        fontWeight: '700',
    },
    symbolStats: {
        flexDirection: 'row',
        gap: spacing.lg,
    },
    symbolStat: {
        ...typography.caption,
        color: colors.textSecondary,
    },
});
