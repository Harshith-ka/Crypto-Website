import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, typography, shadows } from '../../utils/theme';

export default function StrategyEditorScreen({ route, navigation }: any) {
    const { template } = route.params || {};

    return (
        <View style={styles.container}>
            <LinearGradient colors={[colors.primary, colors.primary + 'CC']} style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{template?.name || 'New Strategy'}</Text>
            </LinearGradient>

            <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Configuration</Text>
                    <Text style={styles.description}>
                        {template?.description || 'Configure your custom trading strategy parameters below.'}
                    </Text>

                    <View style={styles.placeholderEditor}>
                        <Ionicons name="code-working" size={48} color={colors.textSecondary + '40'} />
                        <Text style={styles.placeholderText}>
                            Strategy Editor UI Implementation in Progress.
                        </Text>
                        <Text style={styles.templateHint}>
                            Using Template: {template?.name || 'Blank'}
                        </Text>
                    </View>
                </View>

                <TouchableOpacity style={styles.deployBtn}>
                    <Text style={styles.deployBtnText}>Deploy to Demo Account</Text>
                </TouchableOpacity>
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
        paddingTop: 50,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },
    backBtn: {
        padding: 4,
    },
    headerTitle: {
        ...typography.h2,
        color: '#fff',
    },
    content: {
        flex: 1,
    },
    scrollContent: {
        padding: spacing.lg,
    },
    card: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.lg,
        padding: spacing.lg,
        ...shadows.medium,
        marginBottom: spacing.xl,
    },
    sectionTitle: {
        ...typography.h3,
        color: colors.text,
        marginBottom: spacing.sm,
    },
    description: {
        ...typography.body,
        color: colors.textSecondary,
        marginBottom: spacing.xl,
    },
    placeholderEditor: {
        height: 300,
        backgroundColor: colors.background,
        borderRadius: borderRadius.md,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: colors.border,
        padding: spacing.xl,
    },
    placeholderText: {
        ...typography.h3,
        color: colors.textSecondary,
        textAlign: 'center',
        marginTop: spacing.md,
    },
    templateHint: {
        ...typography.caption,
        color: colors.primary,
        marginTop: spacing.sm,
        fontWeight: 'bold',
    },
    deployBtn: {
        backgroundColor: colors.accent,
        paddingVertical: spacing.lg,
        borderRadius: borderRadius.md,
        alignItems: 'center',
        marginTop: spacing.md,
    },
    deployBtnText: {
        ...typography.h3,
        color: colors.text,
        fontWeight: 'bold',
    },
});
