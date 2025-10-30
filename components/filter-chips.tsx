import { BlurView } from 'expo-blur';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { borderRadius, fontSize, fontWeight, spacing } from '../constants/styles';
import { hapticFeedback } from '../utils/haptics';
import { useThemedStyles } from './theme-context';

export interface FilterOption {
    id: string;
    label: string;
    emoji?: string;
}

interface FilterChipsProps {
    filters: FilterOption[];
    selectedFilter: string;
    onSelectFilter: (id: string) => void;
}

export const FilterChips: React.FC<FilterChipsProps> = ({ filters, selectedFilter, onSelectFilter }) => {
    const themed = useThemedStyles();

    const handlePress = (id: string) => {
        hapticFeedback.selection();
        onSelectFilter(id);
    };

    return (
        <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.container}
        >
            {filters.map((filter) => {
                const isSelected = filter.id === selectedFilter;
                return (
                    <TouchableOpacity
                        key={filter.id}
                        onPress={() => handlePress(filter.id)}
                        activeOpacity={0.7}
                    >
                        <BlurView
                            intensity={themed.glass.blur}
                            tint={themed.blurTint}
                            style={[
                                styles.chip,
                                {
                                    backgroundColor: isSelected 
                                        ? themed.accent.primary 
                                        : themed.glass.background,
                                    borderColor: isSelected
                                        ? themed.accent.primary
                                        : themed.glass.border,
                                },
                            ]}
                        >
                            {filter.emoji && <Text style={styles.emoji}>{filter.emoji}</Text>}
                            <Text
                                style={[
                                    styles.label,
                                    {
                                        color: isSelected 
                                            ? (themed.isDark ? '#2d1e14' : '#faf8f5')
                                            : themed.text.primary,
                                        fontWeight: isSelected ? fontWeight.bold : fontWeight.medium,
                                    },
                                ]}
                            >
                                {filter.label}
                            </Text>
                        </BlurView>
                    </TouchableOpacity>
                );
            })}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingVertical: spacing.sm,
        gap: spacing.sm,
    },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.xl,
        borderWidth: 1.5,
        gap: 6,
    },
    emoji: {
        fontSize: 16,
    },
    label: {
        fontSize: fontSize.sm,
        fontFamily: 'System',
    },
});

