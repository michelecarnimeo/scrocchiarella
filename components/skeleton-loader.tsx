import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, ViewStyle } from 'react-native';
import { useThemedStyles } from './theme-context';

interface SkeletonLoaderProps {
    width?: number | string;
    height?: number;
    borderRadius?: number;
    style?: ViewStyle;
}

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({ 
    width = '100%', 
    height = 20, 
    borderRadius = 8,
    style,
}) => {
    const themed = useThemedStyles();
    const opacity = useRef(new Animated.Value(0.3)).current;

    useEffect(() => {
        const animation = Animated.loop(
            Animated.sequence([
                Animated.timing(opacity, {
                    toValue: 1,
                    duration: 800,
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 0.3,
                    duration: 800,
                    useNativeDriver: true,
                }),
            ])
        );
        animation.start();

        return () => animation.stop();
    }, []);

    return (
        <Animated.View
            style={[
                {
                    width,
                    height,
                    borderRadius,
                    backgroundColor: themed.glass.background,
                    opacity,
                },
                style,
            ]}
        />
    );
};

// Skeleton per Card Pizza (con immagine)
export const PizzaCardSkeleton: React.FC = () => {
    const themed = useThemedStyles();

    return (
        <View style={[styles.pizzaCardContainer, { 
            backgroundColor: themed.glass.background,
            borderColor: themed.glass.border,
        }]}>
            <View style={styles.cardContent}>
                {/* Immagine */}
                <SkeletonLoader width={140} height={160} borderRadius={0} />
                
                {/* Info */}
                <View style={styles.infoContainer}>
                    <SkeletonLoader width="70%" height={20} borderRadius={6} />
                    <SkeletonLoader width="90%" height={14} borderRadius={6} style={{ marginTop: 8 }} />
                    <SkeletonLoader width="90%" height={14} borderRadius={6} style={{ marginTop: 4 }} />
                    <SkeletonLoader width="40%" height={22} borderRadius={6} style={{ marginTop: 12 }} />
                    <SkeletonLoader width="100%" height={36} borderRadius={10} style={{ marginTop: 12 }} />
                </View>
            </View>
        </View>
    );
};

// Skeleton per Categoria Card
export const CategoryCardSkeleton: React.FC = () => {
    const themed = useThemedStyles();

    return (
        <View style={[styles.categoryCard, { 
            backgroundColor: themed.glass.background,
            borderColor: themed.glass.border,
        }]}>
            <SkeletonLoader width={60} height={60} borderRadius={30} style={{ marginBottom: 16 }} />
            <SkeletonLoader width="60%" height={24} borderRadius={8} />
            <SkeletonLoader width="80%" height={16} borderRadius={6} style={{ marginTop: 8 }} />
        </View>
    );
};

const styles = StyleSheet.create({
    pizzaCardContainer: {
        marginBottom: 22,
        marginHorizontal: 4,
        borderRadius: 18,
        borderWidth: 1.5,
        overflow: 'hidden',
    },
    cardContent: {
        flexDirection: 'row',
    },
    infoContainer: {
        flex: 1,
        padding: 14,
    },
    categoryCard: {
        marginBottom: 28,
        marginHorizontal: 4,
        paddingVertical: 36,
        paddingHorizontal: 24,
        borderRadius: 32,
        borderWidth: 1.5,
        alignItems: 'center',
        justifyContent: 'center',
    },
});

