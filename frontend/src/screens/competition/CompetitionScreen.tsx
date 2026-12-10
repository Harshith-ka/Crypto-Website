import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    FlatList,
    ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { competitionService, Competition, LeaderboardEntry } from '../../services/competitionService';
import { colors, spacing, borderRadius, typography, shadows } from '../../utils/theme';

export default function CompetitionScreen() {
    const [activeCompetitions, setActiveCompetitions] = useState<Competition[]>([]);
    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
    const [selectedPeriod, setSelectedPeriod] = useState<'all_time' | 'weekly' | 'monthly'>('all_time');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, [selectedPeriod]);

    const loadData = async () => {
        try {
            const [competitions, leaderboardData] = await Promise.all([
                competitionService.getActiveCompetitions(),
                competitionService.getGlobalLeaderboard(selectedPeriod, 50)
            ]);

            setActiveCompetitions(competitions);
            setLeaderboard(leaderboardData.entries);
        } catch (error) {
            console.error('Failed to load competition data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleJoinCompetition = async (competitionId: number) => {
        try {
            await competitionService.joinCompetition(competitionId);
            alert('Successfully joined competition!');
            loadData();
        } catch (error) {
            console.error('Failed to join competition:', error);
            alert('Failed to join competition');
        }
    };

    const getRankColor = (rank?: number) => {
        if (!rank) return colors.textSecondary;
        if (rank === 1) return '#FFD700'; // Gold
        if (rank === 2) return '#C0C0C0'; // Silver
        if (rank === 3) return '#CD7F32'; // Bronze
        return colors.textSecondary;
    };

    const getRankEmoji = (rank?: number) => {
        if (!rank) return '';
        if (rank === 1) return '🥇';
        if (rank === 2) return '🥈';
        if (rank === 3) return '🥉';
        return '';
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            {/* Header */}
            <LinearGradient
                colors={[colors.primary, colors.primary + '99']}
                style={styles.header}
            >
                <Text style={styles.headerTitle}>🏆 Competition Mode</Text>
                <Text style={styles.headerSubtitle}>Compete with traders worldwide</Text>
            </LinearGradient>

            {/* Active Competitions */}
            {activeCompetitions.length > 0 && (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Active Competitions</Text>
                    {activeCompetitions.map((competition) => (
                        <View key={competition.id} style={styles.competitionCard}>
                            <View style={styles.competitionHeader}>
                                <Text style={styles.competitionName}>{competition.name}</Text>
                                <View style={[styles.statusBadge, { backgroundColor: colors.success + '20' }]}>
                                    <Text style={[styles.statusText, { color: colors.success }]}>LIVE</Text>
                                </View>
                            </View>

                            {competition.description && (
                                <Text style={styles.competitionDescription}>{competition.description}</Text>
                            )}

                            <View style={styles.competitionStats}>
                                <View style={styles.statItem}>
                                    <Text style={styles.statLabel}>Prize Pool</Text>
                                    <Text style={styles.statValue}>${competition.prize_pool.toLocaleString()}</Text>
                                </View>
                                <View style={styles.statItem}>
                                    <Text style={styles.statLabel}>Participants</Text>
                                    <Text style={styles.statValue}>{competition.participant_count}</Text>
                                </View>
                                <View style={styles.statItem}>
                                    <Text style={styles.statLabel}>Starting Balance</Text>
                                    <Text style={styles.statValue}>${competition.initial_balance.toLocaleString()}</Text>
                                </View>
                            </View>

                            <TouchableOpacity
                                style={styles.joinButton}
                                onPress={() => handleJoinCompetition(competition.id)}
                            >
                                <LinearGradient
                                    colors={[colors.primary, colors.primary + 'CC']}
                                    style={styles.joinButtonGradient}
                                >
                                    <Text style={styles.joinButtonText}>Join Competition</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                    ))}
                </View>
            )}

            {/* Global Leaderboard */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Global Leaderboard</Text>

                {/* Period Selector */}
                <View style={styles.periodSelector}>
                    {['all_time', 'weekly', 'monthly'].map((period) => (
                        <TouchableOpacity
                            key={period}
                            style={[
                                styles.periodButton,
                                selectedPeriod === period && styles.periodButtonActive
                            ]}
                            onPress={() => setSelectedPeriod(period as any)}
                        >
                            <Text style={[
                                styles.periodButtonText,
                                selectedPeriod === period && styles.periodButtonTextActive
                            ]}>
                                {period === 'all_time' ? 'All Time' : period.charAt(0).toUpperCase() + period.slice(1)}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Leaderboard List */}
                <View style={styles.leaderboardContainer}>
                    {leaderboard.slice(0, 20).map((entry, index) => (
                        <View key={entry.user_id} style={styles.leaderboardRow}>
                            <View style={styles.rankContainer}>
                                <Text style={[styles.rankText, { color: getRankColor(entry.global_rank) }]}>
                                    {getRankEmoji(entry.global_rank)} #{entry.global_rank}
                                </Text>
                            </View>

                            <View style={styles.userInfo}>
                                <Text style={styles.username}>{entry.username}</Text>
                                <Text style={styles.userStats}>
                                    {entry.total_trades} trades • {entry.win_rate.toFixed(1)}% win rate
                                </Text>
                            </View>

                            <View style={styles.returnContainer}>
                                <Text style={[
                                    styles.returnText,
                                    { color: entry.total_return_percent >= 0 ? colors.success : colors.error }
                                ]}>
                                    {entry.total_return_percent >= 0 ? '+' : ''}{entry.total_return_percent.toFixed(2)}%
                                </Text>
                                {entry.competitions_won > 0 && (
                                    <Text style={styles.winsText}>🏆 {entry.competitions_won}</Text>
                                )}
                            </View>
                        </View>
                    ))}
                </View>
            </View>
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
    header: {
        padding: spacing.xl,
        paddingTop: spacing.xxl,
        alignItems: 'center',
    },
    headerTitle: {
        ...typography.h1,
        color: colors.text,
        marginBottom: spacing.xs,
    },
    headerSubtitle: {
        ...typography.body,
        color: colors.text + 'CC',
    },
    section: {
        padding: spacing.lg,
    },
    sectionTitle: {
        ...typography.h3,
        color: colors.text,
        marginBottom: spacing.md,
    },
    competitionCard: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.md,
        padding: spacing.lg,
        marginBottom: spacing.md,
        ...shadows.medium,
    },
    competitionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    competitionName: {
        ...typography.h3,
        color: colors.text,
        flex: 1,
    },
    statusBadge: {
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.sm,
    },
    statusText: {
        ...typography.caption,
        fontWeight: '700',
    },
    competitionDescription: {
        ...typography.body,
        color: colors.textSecondary,
        marginBottom: spacing.md,
    },
    competitionStats: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: spacing.md,
    },
    statItem: {
        flex: 1,
    },
    statLabel: {
        ...typography.caption,
        color: colors.textSecondary,
        marginBottom: spacing.xs,
    },
    statValue: {
        ...typography.body,
        color: colors.text,
        fontWeight: '600',
    },
    joinButton: {
        borderRadius: borderRadius.sm,
        overflow: 'hidden',
    },
    joinButtonGradient: {
        paddingVertical: spacing.md,
        alignItems: 'center',
    },
    joinButtonText: {
        ...typography.body,
        color: colors.text,
        fontWeight: '700',
    },
    periodSelector: {
        flexDirection: 'row',
        gap: spacing.sm,
        marginBottom: spacing.md,
    },
    periodButton: {
        flex: 1,
        paddingVertical: spacing.sm,
        paddingHorizontal: spacing.md,
        backgroundColor: colors.surface,
        borderRadius: borderRadius.sm,
        alignItems: 'center',
    },
    periodButtonActive: {
        backgroundColor: colors.primary,
    },
    periodButtonText: {
        ...typography.bodySmall,
        color: colors.textSecondary,
        fontWeight: '600',
    },
    periodButtonTextActive: {
        color: colors.text,
    },
    leaderboardContainer: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.md,
        overflow: 'hidden',
    },
    leaderboardRow: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    rankContainer: {
        width: 60,
    },
    rankText: {
        ...typography.body,
        fontWeight: '700',
    },
    userInfo: {
        flex: 1,
    },
    username: {
        ...typography.body,
        color: colors.text,
        fontWeight: '600',
        marginBottom: spacing.xs / 2,
    },
    userStats: {
        ...typography.caption,
        color: colors.textSecondary,
    },
    returnContainer: {
        alignItems: 'flex-end',
    },
    returnText: {
        ...typography.body,
        fontWeight: '700',
        marginBottom: spacing.xs / 2,
    },
    winsText: {
        ...typography.caption,
        color: colors.textSecondary,
    },
});
