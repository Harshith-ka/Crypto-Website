import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Modal,
    FlatList,
    ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { alertService, Alert, Notification } from '../../services/alertService';
import { colors, spacing, borderRadius, typography, shadows } from '../../utils/theme';

export default function AlertsScreen() {
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [selectedTab, setSelectedTab] = useState<'alerts' | 'notifications'>('alerts');

    // Create alert form
    const [symbol, setSymbol] = useState('BTCUSDT');
    const [alertType, setAlertType] = useState('price_above');
    const [targetPrice, setTargetPrice] = useState('');

    useEffect(() => {
        loadData();
    }, [selectedTab]);

    const loadData = async () => {
        try {
            if (selectedTab === 'alerts') {
                const alertsData = await alertService.getAlerts();
                setAlerts(alertsData);
            } else {
                const notificationsData = await alertService.getNotifications();
                setNotifications(notificationsData);
            }
        } catch (error) {
            console.error('Failed to load data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateAlert = async () => {
        try {
            await alertService.createAlert({
                symbol,
                alert_type: alertType,
                target_price: parseFloat(targetPrice),
                message: `Alert for ${symbol}`
            });

            setShowCreateModal(false);
            setTargetPrice('');
            loadData();
        } catch (error) {
            console.error('Failed to create alert:', error);
            alert('Failed to create alert');
        }
    };

    const handleDeleteAlert = async (alertId: number) => {
        try {
            await alertService.deleteAlert(alertId);
            loadData();
        } catch (error) {
            console.error('Failed to delete alert:', error);
        }
    };

    const handleMarkRead = async (notificationId: number) => {
        try {
            await alertService.markNotificationRead(notificationId);
            loadData();
        } catch (error) {
            console.error('Failed to mark notification as read:', error);
        }
    };

    const getAlertTypeLabel = (type: string) => {
        const labels: Record<string, string> = {
            'price_above': 'Price Above',
            'price_below': 'Price Below',
            'price_change': 'Price Change',
            'rsi_overbought': 'RSI Overbought',
            'rsi_oversold': 'RSI Oversold',
            'volume_spike': 'Volume Spike'
        };
        return labels[type] || type;
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active':
                return colors.success;
            case 'triggered':
                return colors.warning;
            case 'expired':
            case 'cancelled':
                return colors.textSecondary;
            default:
                return colors.textSecondary;
        }
    };

    const renderAlert = ({ item }: { item: Alert }) => (
        <View style={styles.alertCard}>
            <View style={styles.alertHeader}>
                <Text style={styles.alertSymbol}>{item.symbol.replace('USDT', '')}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                    <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                        {item.status.toUpperCase()}
                    </Text>
                </View>
            </View>

            <Text style={styles.alertType}>{getAlertTypeLabel(item.alert_type)}</Text>

            {item.target_price && (
                <Text style={styles.alertTarget}>Target: ${item.target_price.toFixed(2)}</Text>
            )}

            <View style={styles.alertFooter}>
                <Text style={styles.alertDate}>
                    Created {new Date(item.created_at).toLocaleDateString()}
                </Text>

                {item.status === 'active' && (
                    <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={() => handleDeleteAlert(item.id)}
                    >
                        <Text style={styles.deleteButtonText}>Delete</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );

    const renderNotification = ({ item }: { item: Notification }) => (
        <TouchableOpacity
            style={[styles.notificationCard, !item.is_read && styles.unreadNotification]}
            onPress={() => !item.is_read && handleMarkRead(item.id)}
        >
            <View style={styles.notificationHeader}>
                <Text style={styles.notificationTitle}>{item.title}</Text>
                {!item.is_read && <View style={styles.unreadDot} />}
            </View>

            <Text style={styles.notificationMessage}>{item.message}</Text>

            <Text style={styles.notificationDate}>
                {new Date(item.created_at).toLocaleString()}
            </Text>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {/* Header */}
            <LinearGradient
                colors={[colors.primary, colors.primary + '99']}
                style={styles.header}
            >
                <Text style={styles.headerTitle}>🔔 Alerts & Notifications</Text>
                <Text style={styles.headerSubtitle}>Stay updated on market movements</Text>
            </LinearGradient>

            {/* Tab Selector */}
            <View style={styles.tabSelector}>
                <TouchableOpacity
                    style={[styles.tab, selectedTab === 'alerts' && styles.tabActive]}
                    onPress={() => setSelectedTab('alerts')}
                >
                    <Text style={[styles.tabText, selectedTab === 'alerts' && styles.tabTextActive]}>
                        My Alerts
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.tab, selectedTab === 'notifications' && styles.tabActive]}
                    onPress={() => setSelectedTab('notifications')}
                >
                    <Text style={[styles.tabText, selectedTab === 'notifications' && styles.tabTextActive]}>
                        Notifications
                        {notifications.filter(n => !n.is_read).length > 0 && (
                            <Text style={styles.badge}> {notifications.filter(n => !n.is_read).length}</Text>
                        )}
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Content */}
            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            ) : (
                <ScrollView style={styles.content}>
                    {selectedTab === 'alerts' ? (
                        <>
                            <TouchableOpacity
                                style={styles.createButton}
                                onPress={() => setShowCreateModal(true)}
                            >
                                <LinearGradient
                                    colors={[colors.primary, colors.primary + 'CC']}
                                    style={styles.createButtonGradient}
                                >
                                    <Text style={styles.createButtonText}>+ Create New Alert</Text>
                                </LinearGradient>
                            </TouchableOpacity>

                            {alerts.length > 0 ? (
                                <FlatList
                                    data={alerts}
                                    renderItem={renderAlert}
                                    keyExtractor={(item) => item.id.toString()}
                                    scrollEnabled={false}
                                    contentContainerStyle={styles.listContainer}
                                />
                            ) : (
                                <Text style={styles.emptyText}>No alerts created yet</Text>
                            )}
                        </>
                    ) : (
                        <>
                            {notifications.length > 0 ? (
                                <FlatList
                                    data={notifications}
                                    renderItem={renderNotification}
                                    keyExtractor={(item) => item.id.toString()}
                                    scrollEnabled={false}
                                    contentContainerStyle={styles.listContainer}
                                />
                            ) : (
                                <Text style={styles.emptyText}>No notifications</Text>
                            )}
                        </>
                    )}
                </ScrollView>
            )}

            {/* Create Alert Modal */}
            <Modal
                visible={showCreateModal}
                transparent
                animationType="slide"
                onRequestClose={() => setShowCreateModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Create Price Alert</Text>

                        <Text style={styles.label}>Symbol</Text>
                        <TextInput
                            style={styles.input}
                            value={symbol}
                            onChangeText={setSymbol}
                            placeholder="BTCUSDT"
                            placeholderTextColor={colors.textMuted}
                        />

                        <Text style={styles.label}>Alert Type</Text>
                        <View style={styles.typeSelector}>
                            {['price_above', 'price_below'].map((type) => (
                                <TouchableOpacity
                                    key={type}
                                    style={[styles.typeButton, alertType === type && styles.typeButtonActive]}
                                    onPress={() => setAlertType(type)}
                                >
                                    <Text style={[styles.typeButtonText, alertType === type && styles.typeButtonTextActive]}>
                                        {getAlertTypeLabel(type)}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <Text style={styles.label}>Target Price</Text>
                        <TextInput
                            style={styles.input}
                            value={targetPrice}
                            onChangeText={setTargetPrice}
                            placeholder="50000"
                            keyboardType="numeric"
                            placeholderTextColor={colors.textMuted}
                        />

                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.cancelButton]}
                                onPress={() => setShowCreateModal(false)}
                            >
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.modalButton}
                                onPress={handleCreateAlert}
                            >
                                <LinearGradient
                                    colors={[colors.primary, colors.primary + 'CC']}
                                    style={styles.modalButtonGradient}
                                >
                                    <Text style={styles.modalButtonText}>Create</Text>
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
    badge: {
        ...typography.caption,
        color: colors.error,
        fontWeight: '700',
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
    createButton: {
        borderRadius: borderRadius.md,
        overflow: 'hidden',
        marginBottom: spacing.lg,
    },
    createButtonGradient: {
        paddingVertical: spacing.md,
        alignItems: 'center',
    },
    createButtonText: {
        ...typography.body,
        color: colors.text,
        fontWeight: '700',
    },
    listContainer: {
        gap: spacing.md,
    },
    alertCard: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.md,
        padding: spacing.lg,
        ...shadows.small,
    },
    alertHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    alertSymbol: {
        ...typography.h3,
        color: colors.text,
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
    alertType: {
        ...typography.body,
        color: colors.textSecondary,
        marginBottom: spacing.xs,
    },
    alertTarget: {
        ...typography.body,
        color: colors.text,
        fontWeight: '600',
        marginBottom: spacing.md,
    },
    alertFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    alertDate: {
        ...typography.caption,
        color: colors.textSecondary,
    },
    deleteButton: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        backgroundColor: colors.error + '20',
        borderRadius: borderRadius.sm,
    },
    deleteButtonText: {
        ...typography.caption,
        color: colors.error,
        fontWeight: '600',
    },
    notificationCard: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.md,
        padding: spacing.lg,
        ...shadows.small,
    },
    unreadNotification: {
        borderLeftWidth: 4,
        borderLeftColor: colors.primary,
    },
    notificationHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    notificationTitle: {
        ...typography.body,
        color: colors.text,
        fontWeight: '700',
        flex: 1,
    },
    unreadDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: colors.primary,
    },
    notificationMessage: {
        ...typography.body,
        color: colors.textSecondary,
        marginBottom: spacing.sm,
    },
    notificationDate: {
        ...typography.caption,
        color: colors.textMuted,
    },
    emptyText: {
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
    },
    typeSelector: {
        flexDirection: 'row',
        gap: spacing.sm,
        marginBottom: spacing.md,
    },
    typeButton: {
        flex: 1,
        paddingVertical: spacing.sm,
        backgroundColor: colors.background,
        borderRadius: borderRadius.sm,
        alignItems: 'center',
    },
    typeButtonActive: {
        backgroundColor: colors.primary,
    },
    typeButtonText: {
        ...typography.bodySmall,
        color: colors.textSecondary,
        fontWeight: '600',
    },
    typeButtonTextActive: {
        color: colors.text,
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
