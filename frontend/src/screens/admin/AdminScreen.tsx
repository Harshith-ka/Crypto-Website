import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    FlatList,
    ActivityIndicator,
    TextInput,
    Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { adminService, UserManagement, SystemStats } from '../../services/adminService';
import { colors, spacing, borderRadius, typography, shadows } from '../../utils/theme';

export default function AdminScreen() {
    const [stats, setStats] = useState<SystemStats | null>(null);
    const [users, setUsers] = useState<UserManagement[]>([]);
    const [selectedTab, setSelectedTab] = useState<'overview' | 'users' | 'logs'>('overview');
    const [loading, setLoading] = useState(true);
    const [showSuspendModal, setShowSuspendModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState<UserManagement | null>(null);
    const [suspendReason, setSuspendReason] = useState('');

    useEffect(() => {
        loadData();
    }, [selectedTab]);

    const loadData = async () => {
        try {
            if (selectedTab === 'overview') {
                const statsData = await adminService.getSystemStats();
                setStats(statsData);
            } else if (selectedTab === 'users') {
                const usersData = await adminService.getAllUsers(0, 100);
                setUsers(usersData);
            }
        } catch (error) {
            console.error('Failed to load admin data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSuspendUser = async () => {
        if (!selectedUser || !suspendReason) return;

        try {
            await adminService.suspendUser(selectedUser.id, suspendReason, 30);
            setShowSuspendModal(false);
            setSuspendReason('');
            setSelectedUser(null);
            loadData();
            alert('User suspended successfully');
        } catch (error) {
            console.error('Failed to suspend user:', error);
            alert('Failed to suspend user');
        }
    };

    const handleActivateUser = async (userId: number) => {
        try {
            await adminService.activateUser(userId);
            loadData();
            alert('User activated successfully');
        } catch (error) {
            console.error('Failed to activate user:', error);
        }
    };

    const renderStatCard = (title: string, value: string | number, icon: string) => (
        <View style={styles.statCard}>
            <Text style={styles.statIcon}>{icon}</Text>
            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statTitle}>{title}</Text>
        </View>
    );

    const renderUser = ({ item }: { item: UserManagement }) => (
        <View style={styles.userCard}>
            <View style={styles.userHeader}>
                <View>
                    <Text style={styles.username}>{item.username}</Text>
                    <Text style={styles.userEmail}>{item.email}</Text>
                </View>
                <View style={[
                    styles.statusBadge,
                    { backgroundColor: item.is_active ? colors.success + '20' : colors.error + '20' }
                ]}>
                    <Text style={[
                        styles.statusText,
                        { color: item.is_active ? colors.success : colors.error }
                    ]}>
                        {item.is_active ? 'ACTIVE' : 'SUSPENDED'}
                    </Text>
                </View>
            </View>

            <View style={styles.userStats}>
                <View style={styles.userStat}>
                    <Text style={styles.userStatLabel}>Trades</Text>
                    <Text style={styles.userStatValue}>{item.total_trades}</Text>
                </View>
                <View style={styles.userStat}>
                    <Text style={styles.userStatLabel}>Total PnL</Text>
                    <Text style={[
                        styles.userStatValue,
                        { color: item.total_pnl >= 0 ? colors.success : colors.error }
                    ]}>
                        ${item.total_pnl.toFixed(2)}
                    </Text>
                </View>
                <View style={styles.userStat}>
                    <Text style={styles.userStatLabel}>Joined</Text>
                    <Text style={styles.userStatValue}>
                        {new Date(item.created_at).toLocaleDateString()}
                    </Text>
                </View>
            </View>

            <View style={styles.userActions}>
                {item.is_active ? (
                    <TouchableOpacity
                        style={[styles.actionButton, styles.suspendButton]}
                        onPress={() => {
                            setSelectedUser(item);
                            setShowSuspendModal(true);
                        }}
                    >
                        <Text style={styles.actionButtonText}>Suspend</Text>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity
                        style={[styles.actionButton, styles.activateButton]}
                        onPress={() => handleActivateUser(item.id)}
                    >
                        <Text style={styles.actionButtonText}>Activate</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            {/* Header */}
            <LinearGradient
                colors={[colors.primary, colors.primary + '99']}
                style={styles.header}
            >
                <Text style={styles.headerTitle}>⚙️ Admin Panel</Text>
                <Text style={styles.headerSubtitle}>System management & monitoring</Text>
            </LinearGradient>

            {/* Tab Selector */}
            <View style={styles.tabSelector}>
                {['overview', 'users', 'logs'].map((tab) => (
                    <TouchableOpacity
                        key={tab}
                        style={[styles.tab, selectedTab === tab && styles.tabActive]}
                        onPress={() => setSelectedTab(tab as any)}
                    >
                        <Text style={[styles.tabText, selectedTab === tab && styles.tabTextActive]}>
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Content */}
            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            ) : (
                <ScrollView style={styles.content}>
                    {selectedTab === 'overview' && stats && (
                        <View style={styles.statsGrid}>
                            {renderStatCard('Total Users', stats.total_users, '👥')}
                            {renderStatCard('Active Users', stats.active_users, '✅')}
                            {renderStatCard('Total Trades', stats.total_trades.toLocaleString(), '📊')}
                            {renderStatCard('Total Volume', `$${(stats.total_volume / 1000000).toFixed(1)}M`, '💰')}
                            {renderStatCard('Active Strategies', stats.active_strategies, '🤖')}
                            {renderStatCard('Competitions', stats.active_competitions, '🏆')}
                        </View>
                    )}

                    {selectedTab === 'users' && (
                        <FlatList
                            data={users}
                            renderItem={renderUser}
                            keyExtractor={(item) => item.id.toString()}
                            scrollEnabled={false}
                            contentContainerStyle={styles.listContainer}
                        />
                    )}

                    {selectedTab === 'logs' && (
                        <Text style={styles.comingSoon}>Activity logs coming soon...</Text>
                    )}
                </ScrollView>
            )}

            {/* Suspend User Modal */}
            <Modal
                visible={showSuspendModal}
                transparent
                animationType="slide"
                onRequestClose={() => setShowSuspendModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Suspend User</Text>

                        {selectedUser && (
                            <Text style={styles.modalSubtitle}>
                                Suspending: {selectedUser.username}
                            </Text>
                        )}

                        <Text style={styles.label}>Reason</Text>
                        <TextInput
                            style={styles.input}
                            value={suspendReason}
                            onChangeText={setSuspendReason}
                            placeholder="Enter suspension reason"
                            placeholderTextColor={colors.textMuted}
                            multiline
                            numberOfLines={3}
                        />

                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.cancelButton]}
                                onPress={() => {
                                    setShowSuspendModal(false);
                                    setSuspendReason('');
                                    setSelectedUser(null);
                                }}
                            >
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.modalButton}
                                onPress={handleSuspendUser}
                            >
                                <LinearGradient
                                    colors={[colors.error, colors.error + 'CC']}
                                    style={styles.modalButtonGradient}
                                >
                                    <Text style={styles.modalButtonText}>Suspend</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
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
    tabSelector: {
        flexDirection: 'row',
        padding: spacing.md,
        gap: spacing.sm,
    },
    tab: {
        flex: 1,
        paddingVertical: spacing.sm,
        backgroundColor: colors.surface,
        borderRadius: borderRadius.sm,
        alignItems: 'center',
    },
    tabActive: {
        backgroundColor: colors.primary,
    },
    tabText: {
        ...typography.body,
        color: colors.textSecondary,
        fontWeight: '600',
    },
    tabTextActive: {
        color: colors.text,
    },
    content: {
        flex: 1,
        padding: spacing.lg,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.md,
    },
    statCard: {
        width: '48%',
        backgroundColor: colors.surface,
        borderRadius: borderRadius.md,
        padding: spacing.lg,
        alignItems: 'center',
        ...shadows.small,
    },
    statIcon: {
        fontSize: 32,
        marginBottom: spacing.sm,
    },
    statValue: {
        ...typography.h2,
        color: colors.text,
        marginBottom: spacing.xs,
    },
    statTitle: {
        ...typography.caption,
        color: colors.textSecondary,
    },
    listContainer: {
        gap: spacing.md,
    },
    userCard: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.md,
        padding: spacing.lg,
        ...shadows.small,
    },
    userHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: spacing.md,
    },
    username: {
        ...typography.h3,
        color: colors.text,
        marginBottom: spacing.xs / 2,
    },
    userEmail: {
        ...typography.caption,
        color: colors.textSecondary,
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
    userStats: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: spacing.md,
    },
    userStat: {
        flex: 1,
    },
    userStatLabel: {
        ...typography.caption,
        color: colors.textSecondary,
        marginBottom: spacing.xs / 2,
    },
    userStatValue: {
        ...typography.body,
        color: colors.text,
        fontWeight: '600',
    },
    userActions: {
        flexDirection: 'row',
        gap: spacing.sm,
    },
    actionButton: {
        flex: 1,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.sm,
        alignItems: 'center',
    },
    suspendButton: {
        backgroundColor: colors.error + '20',
    },
    activateButton: {
        backgroundColor: colors.success + '20',
    },
    actionButtonText: {
        ...typography.body,
        fontWeight: '600',
    },
    comingSoon: {
        ...typography.body,
        color: colors.textSecondary,
        textAlign: 'center',
        marginTop: spacing.xl,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        padding: spacing.xl,
    },
    modalContent: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.lg,
        padding: spacing.xl,
    },
    modalTitle: {
        ...typography.h2,
        color: colors.text,
        marginBottom: spacing.sm,
    },
    modalSubtitle: {
        ...typography.body,
        color: colors.textSecondary,
        marginBottom: spacing.lg,
    },
    label: {
        ...typography.body,
        color: colors.text,
        marginBottom: spacing.sm,
        fontWeight: '600',
    },
    input: {
        backgroundColor: colors.background,
        borderRadius: borderRadius.sm,
        padding: spacing.md,
        ...typography.body,
        color: colors.text,
        marginBottom: spacing.md,
        minHeight: 80,
        textAlignVertical: 'top',
    },
    modalButtons: {
        flexDirection: 'row',
        gap: spacing.md,
        marginTop: spacing.lg,
    },
    modalButton: {
        flex: 1,
        borderRadius: borderRadius.sm,
        overflow: 'hidden',
    },
    cancelButton: {
        backgroundColor: colors.background,
    },
    cancelButtonText: {
        ...typography.body,
        color: colors.textSecondary,
        fontWeight: '600',
        textAlign: 'center',
        paddingVertical: spacing.md,
    },
    modalButtonGradient: {
        paddingVertical: spacing.md,
        alignItems: 'center',
    },
    modalButtonText: {
        ...typography.body,
        color: colors.text,
        fontWeight: '700',
    },
});
