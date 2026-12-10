
import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { competitionService, Competition, ParticipantStats } from '../../services/competitionService';
import { colors, spacing, borderRadius, typography, shadows } from '../../utils/theme';
import { Ionicons } from '@expo/vector-icons';

export default function CompetitionDetailsScreen({ route, navigation }: any) {
    const { competition } = route.params;
    const [leaderboard, setLeaderboard] = useState<ParticipantStats[]>([]);
    const [userRank, setUserRank] = useState<ParticipantStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [isJoined, setIsJoined] = useState(false);

    useEffect(() => {
        loadLeaderboard();
    }, []);

    const loadLeaderboard = async () => {
        try {
            const data = await competitionService.getCompetitionLeaderboard(competition.id);
            setLeaderboard(data.participants);

            // Check if current user is participant (simulated, ideally check against user ID)
            // For now, we assume if they can see the trade button they might be joined.
            // But actually we need to check if they are in the participants list.
            // This logic depends on having the current user ID available.

            // Let's rely on the user manually joining or the API returning participation status.
            setIsJoined(data.participants.some((p: any) => p.user_id === 1)); // Replace with actual user check

        } catch (error) {
            console.error('Failed to load leaderboard:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleJoin = async () => {
        try {
            await competitionService.joinCompetition(competition.id);
            Alert.alert('Success', 'You have joined the competition!');
            setIsJoined(true);
            loadLeaderboard();
        } catch (error) {
            Alert.alert('Error', 'Failed to join competition');
        }
    };

    const handleTrade = () => {
        // Navigate to Market but with competition context
        // Or specific asset selection for this competition
        // For simplicity, let's go to Market screen and pass competition param? 
        // But MarketScreen needs to support passing it down.
        // Better: Go to MultiAssetMarketScreen with competition param.
        navigation.navigate('Market', {
            screen: 'MultiAssetMarket',
            params: { competition: competition }
        });
    };

    const getRankColor = (rank: number) => {
        if (rank === 1) return '#FFD700';
        if (rank === 2) return '#C0C0C0';
        if (rank === 3) return '#CD7F32';
        return colors.textSecondary;
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={[colors.primary, colors.primary + '99']}
                style={styles.header}
            >
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{competition.name}</Text>
                <Text style={styles.headerSubtitle}>Prize Pool: ${competition.prize_pool.toLocaleString()}</Text>
            </LinearGradient>

            <ScrollView style={styles.content}>
                <View style={styles.statsCard}>
                    <View style={styles.statRow}>
                        <View style={styles.statItem}>
                            <Text style={styles.statLabel}>Participants</Text>
                            <Text style={styles.statValue}>{leaderboard.length}</Text>
                        </View>
                        <View style={styles.statItem}>
                            <Text style={styles.statLabel}>Start Balance</Text>
                            <Text style={styles.statValue}>${competition.initial_balance.toLocaleString()}</Text>
                        </View>
                        <View style={styles.statItem}>
                            <Text style={styles.statLabel}>Status</Text>
                            <Text style={[styles.statValue, { color: colors.success }]}>Active</Text>
                        </View>
                    </View>
                    <Text style={styles.description}>{competition.description}</Text>

                    {!isJoined ? (
                        <TouchableOpacity style={styles.actionButton} onPress={handleJoin}>
                            <LinearGradient colors={[colors.success, colors.success + 'CC']} style={styles.gradientButton}>
                                <Text style={styles.buttonText}>Join Competition</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    ) : (
                        <TouchableOpacity style={styles.actionButton} onPress={handleTrade}>
                            <LinearGradient colors={[colors.primary, colors.primary + 'CC']} style={styles.gradientButton}>
                                <Text style={styles.buttonText}>Trade Now</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    )}
                </View>

                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Leaderboard</Text>
                </View>

                <View style={styles.leaderboardList}>
                    <View style={styles.tableHeader}>
                        <Text style={[styles.headerCell, { flex: 0.5 }]}>Rank</Text>
                        <Text style={[styles.headerCell, { flex: 2 }]}>Trader</Text>
                        <Text style={[styles.headerCell, { flex: 1, textAlign: 'right' }]}>Return</Text>
                        <Text style={[styles.headerCell, { flex: 1, textAlign: 'right' }]}>P&L</Text>
                    </View>

                    {leaderboard.map((item, index) => (
                        <View key={item.user_id} style={styles.tableRow}>
                            <Text style={[styles.rankCell, { color: getRankColor(item.rank || index + 1), flex: 0.5 }]}>
                                #{item.rank || index + 1}
                            </Text>
                            <Text style={[styles.userCell, { flex: 2 }]}>{item.username}</Text>
                            <Text style={[styles.returnCell, { flex: 1, color: item.total_return_percent >= 0 ? colors.success : colors.error }]}>
                                {item.total_return_percent.toFixed(2)}%
                            </Text>
                            <Text style={[styles.pnlCell, { flex: 1, color: item.total_return >= 0 ? colors.success : colors.error }]}>
                                ${item.total_return?.toLocaleString()}
                            </Text>
                        </View>
                    ))}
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
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        padding: spacing.lg,
        paddingTop: spacing.xxl + 10,
        borderBottomLeftRadius: borderRadius.lg,
        borderBottomRightRadius: borderRadius.lg,
    },
    backButton: {
        position: 'absolute',
        top: spacing.xxl,
        left: spacing.lg,
        zIndex: 10,
    },
    headerTitle: {
        ...typography.h2,
        color: '#fff',
        textAlign: 'center',
        marginBottom: spacing.xs,
    },
    headerSubtitle: {
        ...typography.body,
        color: 'rgba(255,255,255,0.8)',
        textAlign: 'center',
    },
    content: {
        flex: 1,
        padding: spacing.lg,
    },
    statsCard: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.md,
        padding: spacing.lg,
        ...shadows.medium,
        marginBottom: spacing.lg,
    },
    statRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: spacing.md,
    },
    statItem: {
        alignItems: 'center',
    },
    statLabel: {
        ...typography.caption,
        color: colors.textSecondary,
    },
    statValue: {
        ...typography.body,
        fontWeight: 'bold',
        color: colors.text,
        marginTop: spacing.xs / 2,
    },
    description: {
        ...typography.body,
        color: colors.textSecondary,
        marginBottom: spacing.lg,
        lineHeight: 20,
    },
    actionButton: {
        borderRadius: borderRadius.md,
        overflow: 'hidden',
    },
    gradientButton: {
        paddingVertical: spacing.md,
        alignItems: 'center',
    },
    buttonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    sectionHeader: {
        marginBottom: spacing.md,
    },
    sectionTitle: {
        ...typography.h3,
        color: colors.text,
    },
    leaderboardList: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.md,
        ...shadows.small,
        overflow: 'hidden',
        marginBottom: spacing.xxl,
    },
    tableHeader: {
        flexDirection: 'row',
        padding: spacing.md,
        backgroundColor: colors.background,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    headerCell: {
        ...typography.caption,
        fontWeight: 'bold',
        color: colors.textSecondary,
    },
    tableRow: {
        flexDirection: 'row',
        padding: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        alignItems: 'center',
    },
    rankCell: {
        fontWeight: 'bold',
        fontSize: 16,
    },
    userCell: {
        ...typography.body,
        color: colors.text,
    },
    returnCell: {
        ...typography.body,
        textAlign: 'right',
        fontWeight: '600',
    },
    pnlCell: {
        ...typography.caption,
        textAlign: 'right',
    },
});
