import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { strategyService, StrategyTemplate } from '../../services/strategyService';
import { colors, spacing, borderRadius, typography, shadows } from '../../utils/theme';

export default function AlgoLabScreen({ navigation }: any) {
    const [templates, setTemplates] = useState<StrategyTemplate[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadTemplates();
    }, []);

    const loadTemplates = async () => {
        try {
            const data = await strategyService.getTemplates();
            setTemplates(data);
        } catch (error) {
            console.error('Failed to load templates:', error);
        } finally {
            setLoading(false);
        }
    };

    const getDifficultyColor = (difficulty: string) => {
        switch (difficulty.toLowerCase()) {
            case 'beginner':
                return colors.success;
            case 'intermediate':
                return colors.warning;
            case 'advanced':
                return colors.error;
            default:
                return colors.textSecondary;
        }
    };

    const renderTemplate = ({ item }: { item: StrategyTemplate }) => (
        <View style={styles.templateCard}>
            <View style={styles.templateHeader}>
                <Text style={styles.templateName}>{item.name}</Text>
                <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(item.difficulty) + '20' }]}>
                    <Text style={[styles.difficultyText, { color: getDifficultyColor(item.difficulty) }]}>
                        {item.difficulty}
                    </Text>
                </View>
            </View>
            <Text style={styles.templateDescription}>{item.description}</Text>
            <TouchableOpacity
                style={styles.useButton}
                onPress={() => navigation.navigate('StrategyEditor', { template: item })}
            >
                <LinearGradient
                    colors={[colors.primary, colors.primary + 'CC']}
                    style={styles.useButtonGradient}
                >
                    <Text style={styles.useButtonText}>Use Template</Text>
                </LinearGradient>
            </TouchableOpacity>
        </View>
    );

    return (
        <View style={styles.container}>
            {/* Header */}
            <LinearGradient
                colors={[colors.primary, colors.primary + '99']}
                style={styles.header}
            >
                <Text style={styles.headerTitle}>Algo Trading Lab</Text>
                <Text style={styles.headerSubtitle}>Create & deploy custom trading strategies</Text>
            </LinearGradient>

            <ScrollView style={styles.content}>
                {/* Quick Actions */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Quick Actions</Text>
                    <View style={styles.actionButtons}>
                        <TouchableOpacity
                            style={styles.actionButton}
                            onPress={() => navigation.navigate('StrategyEditor', {})}
                        >
                            <LinearGradient
                                colors={[colors.success, colors.success + 'CC']}
                                style={styles.actionButtonGradient}
                            >
                                <Text style={styles.actionButtonText}>✏️ Create Custom</Text>
                            </LinearGradient>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.actionButton}
                            onPress={() => navigation.navigate('MyStrategies')}
                        >
                            <LinearGradient
                                colors={[colors.primary, colors.primary + 'CC']}
                                style={styles.actionButtonGradient}
                            >
                                <Text style={styles.actionButtonText}>📊 My Strategies</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Strategy Templates */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Pre-Built Templates</Text>
                    <FlatList
                        data={templates}
                        renderItem={renderTemplate}
                        keyExtractor={(item) => item.id}
                        scrollEnabled={false}
                        contentContainerStyle={styles.templateList}
                    />
                </View>

                {/* Info Section */}
                <View style={styles.infoSection}>
                    <Text style={styles.infoTitle}>🚀 How It Works</Text>
                    <Text style={styles.infoText}>
                        1. Choose a template or create from scratch{'\n'}
                        2. Customize parameters or write custom logic{'\n'}
                        3. Backtest on historical data{'\n'}
                        4. Deploy live when ready{'\n'}
                        5. Monitor performance in real-time
                    </Text>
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
        padding: spacing.xl,
        paddingTop: spacing.xxl,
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
    content: {
        flex: 1,
    },
    section: {
        padding: spacing.lg,
    },
    sectionTitle: {
        ...typography.h3,
        color: colors.text,
        marginBottom: spacing.md,
    },
    actionButtons: {
        flexDirection: 'row',
        gap: spacing.md,
    },
    actionButton: {
        flex: 1,
        borderRadius: borderRadius.md,
        overflow: 'hidden',
    },
    actionButtonGradient: {
        paddingVertical: spacing.lg,
        alignItems: 'center',
    },
    actionButtonText: {
        ...typography.body,
        color: colors.text,
        fontWeight: '700',
    },
    templateList: {
        gap: spacing.md,
    },
    templateCard: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.md,
        padding: spacing.lg,
        ...shadows.small,
    },
    templateHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    templateName: {
        ...typography.h3,
        color: colors.text,
        flex: 1,
    },
    difficultyBadge: {
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.sm,
    },
    difficultyText: {
        ...typography.caption,
        fontWeight: '600',
    },
    templateDescription: {
        ...typography.body,
        color: colors.textSecondary,
        marginBottom: spacing.md,
    },
    useButton: {
        borderRadius: borderRadius.sm,
        overflow: 'hidden',
    },
    useButtonGradient: {
        paddingVertical: spacing.sm,
        alignItems: 'center',
    },
    useButtonText: {
        ...typography.bodySmall,
        color: colors.text,
        fontWeight: '600',
    },
    infoSection: {
        margin: spacing.lg,
        padding: spacing.lg,
        backgroundColor: colors.surface,
        borderRadius: borderRadius.md,
        borderLeftWidth: 4,
        borderLeftColor: colors.primary,
    },
    infoTitle: {
        ...typography.h3,
        color: colors.text,
        marginBottom: spacing.sm,
    },
    infoText: {
        ...typography.body,
        color: colors.textSecondary,
        lineHeight: 24,
    },
});
