import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography } from '../../utils/theme';

export default function MyStrategiesScreen() {
    return (
        <View style={styles.container}>
            <Text style={styles.text}>My Strategies - Coming Soon</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
        justifyContent: 'center',
        alignItems: 'center',
    },
    text: {
        ...typography.h3,
        color: colors.text,
    },
});
