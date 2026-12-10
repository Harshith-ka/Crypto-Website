import React, { useEffect, useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    RefreshControl,
    Alert,
    Modal,
    TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';
import { walletService } from '../../services/walletService';
import { setWallet, setBalance } from '../../store/slices/walletSlice';
import { RootState } from '../../store';
import { colors, spacing, borderRadius, typography, shadows } from '../../utils/theme';

export default function WalletScreen() {
    const [refreshing, setRefreshing] = useState(false);
    const [paperMoneyAmount, setPaperMoneyAmount] = useState('10000');
    const [isModalVisible, setIsModalVisible] = useState(false);
    const dispatch = useDispatch();
    const { wallet, balance } = useSelector((state: RootState) => state.wallet);

    useFocusEffect(
        useCallback(() => {
            loadWalletData();
        }, [])
    );

    const loadWalletData = async () => {
        try {
            const [walletData, balanceData] = await Promise.all([
                walletService.getWallet(),
                walletService.getBalance(),
            ]);
            dispatch(setWallet(walletData));
            dispatch(setBalance(balanceData));
        } catch (error) {
            console.error('Failed to load wallet:', error);
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await loadWalletData();
        setRefreshing(false);
    };

    const handleAddPaperMoney = () => {
        setIsModalVisible(true);
    };

    const handleAddSubmit = async () => {
        const numAmount = parseFloat(paperMoneyAmount);
        if (isNaN(numAmount) || numAmount <= 0) {
            Alert.alert('Error', 'Please enter a valid amount');
            return;
        }

        try {
            const updatedWallet = await walletService.addPaperMoney(numAmount);
            dispatch(setWallet(updatedWallet));
            await loadWalletData();
            setIsModalVisible(false);
            Alert.alert('Success', `Added ${wallet?.currency} ${numAmount.toLocaleString()}`);
        } catch (error: any) {
            Alert.alert('Error', error.response?.data?.detail || 'Failed to add paper money');
        }
    };

    const handleResetWallet = () => {
        Alert.alert(
            'Reset Wallet',
            'Do you want to keep your paper money?',
            [
                {
                    text: 'Reset All',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const updatedWallet = await walletService.resetWallet(false);
                            dispatch(setWallet(updatedWallet));
                            await loadWalletData();
                            Alert.alert('Success', 'Wallet reset successfully');
                        } catch (error) {
                            Alert.alert('Error', 'Failed to reset wallet');
                        }
                    },
                },
                {
                    text: 'Keep Paper Money',
                    onPress: async () => {
                        try {
                            const updatedWallet = await walletService.resetWallet(true);
                            dispatch(setWallet(updatedWallet));
                            await loadWalletData();
                            Alert.alert('Success', 'Wallet reset (paper money kept)');
                        } catch (error) {
                            Alert.alert('Error', 'Failed to reset wallet');
                        }
                    },
                },
                { text: 'Cancel', style: 'cancel' },
            ]
        );
    };

    const formatCurrency = (value: number) => {
        return `${wallet?.currency || 'INR'} ${value.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;
    };

    return (
        <View style={styles.container}>
            <ScrollView
                style={styles.scrollView}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
                {/* Balance Card */}
                <LinearGradient
                    colors={[colors.primary, colors.primaryDark]}
                    style={styles.balanceCard}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                >
                    <Text style={styles.balanceLabel}>Total Equity</Text>
                    <Text style={styles.balanceAmount}>
                        {balance ? formatCurrency(balance.total_equity) : '---'}
                    </Text>
                    <View style={styles.balanceRow}>
                        <View>
                            <Text style={styles.balanceSubLabel}>Available</Text>
                            <Text style={styles.balanceSubAmount}>
                                {balance ? formatCurrency(balance.available_balance) : '---'}
                            </Text>
                        </View>
                        <View style={styles.balanceRowItem}>
                            <Text style={styles.balanceSubLabel}>Unrealized PnL</Text>
                            <Text
                                style={[
                                    styles.balanceSubAmount,
                                    { color: balance && balance.unrealized_pnl >= 0 ? colors.success : colors.error },
                                ]}
                            >
                                {balance ? formatCurrency(balance.unrealized_pnl) : '---'}
                            </Text>
                        </View>
                    </View>
                </LinearGradient>

                {/* Stats Grid */}
                <View style={styles.statsGrid}>
                    <View style={styles.statCard}>
                        <Text style={styles.statLabel}>Used Margin</Text>
                        <Text style={styles.statValue}>
                            {balance ? formatCurrency(balance.used_margin) : '---'}
                        </Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statLabel}>Realized PnL</Text>
                        <Text
                            style={[
                                styles.statValue,
                                { color: balance && balance.realized_pnl >= 0 ? colors.success : colors.error },
                            ]}
                        >
                            {balance ? formatCurrency(balance.realized_pnl) : '---'}
                        </Text>
                    </View>
                </View>

                <View style={styles.statsGrid}>
                    <View style={styles.statCard}>
                        <Text style={styles.statLabel}>Initial Balance</Text>
                        <Text style={styles.statValue}>
                            {wallet ? formatCurrency(wallet.initial_balance) : '---'}
                        </Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statLabel}>Paper Money Added</Text>
                        <Text style={[styles.statValue, { color: colors.accent }]}>
                            {wallet ? formatCurrency(wallet.paper_money_added) : '---'}
                        </Text>
                    </View>
                </View>

                {/* Actions */}
                <View style={styles.actions}>
                    <TouchableOpacity style={styles.actionButton} onPress={handleAddPaperMoney}>
                        <LinearGradient
                            colors={[colors.accent, colors.accentDark]}
                            style={styles.actionButtonGradient}
                        >
                            <Text style={styles.actionButtonText}>Add Paper Money</Text>
                        </LinearGradient>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionButton} onPress={handleResetWallet}>
                        <View style={styles.actionButtonOutline}>
                            <Text style={styles.actionButtonTextOutline}>Reset Wallet</Text>
                        </View>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            <Modal
                visible={isModalVisible}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setIsModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Add Paper Money</Text>
                        <Text style={styles.modalSubtitle}>How much virtual money would you like to add?</Text>

                        <TextInput
                            style={styles.input}
                            value={paperMoneyAmount}
                            onChangeText={setPaperMoneyAmount}
                            keyboardType="numeric"
                            placeholder="Enter amount"
                            placeholderTextColor={colors.textSecondary}
                        />

                        <View style={styles.quickAmounts}>
                            {['10000', '50000', '100000'].map((amt) => (
                                <TouchableOpacity
                                    key={amt}
                                    style={styles.quickAmountBtn}
                                    onPress={() => setPaperMoneyAmount(amt)}
                                >
                                    <Text style={styles.quickAmountText}>₹{parseInt(amt).toLocaleString()}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <View style={styles.modalActions}>
                            <TouchableOpacity
                                style={[styles.modalBtn, styles.cancelBtn]}
                                onPress={() => setIsModalVisible(false)}
                            >
                                <Text style={styles.cancelBtnText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalBtn, styles.submitBtn]}
                                onPress={handleAddSubmit}
                            >
                                <Text style={styles.submitBtnText}>Add Money</Text>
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
    scrollView: {
        flex: 1,
    },
    balanceCard: {
        margin: spacing.lg,
        padding: spacing.lg,
        borderRadius: borderRadius.lg,
        ...shadows.medium,
    },
    balanceLabel: {
        ...typography.bodySmall,
        color: colors.text,
        opacity: 0.8,
    },
    balanceAmount: {
        ...typography.h1,
        color: colors.text,
        marginTop: spacing.sm,
        marginBottom: spacing.lg,
    },
    balanceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    balanceRowItem: {
        alignItems: 'flex-end',
    },
    balanceSubLabel: {
        ...typography.caption,
        color: colors.text,
        opacity: 0.7,
    },
    balanceSubAmount: {
        ...typography.body,
        color: colors.text,
        fontWeight: '600',
        marginTop: spacing.xs,
    },
    statsGrid: {
        flexDirection: 'row',
        paddingHorizontal: spacing.lg,
        marginBottom: spacing.md,
        gap: spacing.md,
    },
    statCard: {
        flex: 1,
        backgroundColor: colors.surface,
        padding: spacing.md,
        borderRadius: borderRadius.md,
        ...shadows.small,
    },
    statLabel: {
        ...typography.caption,
        color: colors.textSecondary,
    },
    statValue: {
        ...typography.body,
        color: colors.text,
        fontWeight: '600',
        marginTop: spacing.xs,
    },
    actions: {
        padding: spacing.lg,
        gap: spacing.md,
    },
    actionButton: {
        borderRadius: borderRadius.md,
        overflow: 'hidden',
    },
    actionButtonGradient: {
        paddingVertical: spacing.md,
        alignItems: 'center',
    },
    actionButtonText: {
        ...typography.body,
        color: colors.text,
        fontWeight: '600',
    },
    actionButtonOutline: {
        paddingVertical: spacing.md,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: borderRadius.md,
    },
    actionButtonTextOutline: {
        ...typography.body,
        color: colors.textSecondary,
        fontWeight: '600',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        padding: spacing.xl,
    },
    modalContent: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.lg,
        padding: spacing.lg,
        ...shadows.large,
    },
    modalTitle: {
        ...typography.h2,
        color: colors.text,
        marginBottom: spacing.xs,
    },
    modalSubtitle: {
        ...typography.caption,
        color: colors.textSecondary,
        marginBottom: spacing.lg,
    },
    input: {
        backgroundColor: colors.background,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        color: colors.text,
        ...typography.h3,
        textAlign: 'center',
        marginBottom: spacing.md,
    },
    quickAmounts: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: spacing.xl,
    },
    quickAmountBtn: {
        backgroundColor: colors.border,
        paddingVertical: spacing.sm,
        paddingHorizontal: spacing.md,
        borderRadius: borderRadius.full,
    },
    quickAmountText: {
        ...typography.caption,
        color: colors.text,
        fontWeight: '600',
    },
    modalActions: {
        flexDirection: 'row',
        gap: spacing.md,
    },
    modalBtn: {
        flex: 1,
        paddingVertical: spacing.md,
        alignItems: 'center',
        borderRadius: borderRadius.md,
    },
    cancelBtn: {
        backgroundColor: colors.border,
    },
    submitBtn: {
        backgroundColor: colors.accent,
    },
    cancelBtnText: {
        ...typography.body,
        color: colors.textSecondary,
        fontWeight: '600',
    },
    submitBtnText: {
        ...typography.body,
        color: colors.text,
        fontWeight: '600',
    },
});
