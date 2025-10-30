import { BlurView } from 'expo-blur';
import React, { useState } from 'react';
import { Animated, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { borderRadius, fontSize, spacing } from '../constants/styles';
import { hapticFeedback } from '../utils/haptics';
import { useThemedStyles } from './theme-context';
import { IconSymbol } from './ui/icon-symbol';

interface SearchBarProps {
    value: string;
    onChangeText: (text: string) => void;
    placeholder?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({ 
    value, 
    onChangeText, 
    placeholder = "Cerca pizza..." 
}) => {
    const themed = useThemedStyles();
    const [isFocused, setIsFocused] = useState(false);
    const scaleAnim = React.useRef(new Animated.Value(1)).current;
    const animationRef = React.useRef<Animated.CompositeAnimation | null>(null);

    React.useEffect(() => {
        return () => {
            if (animationRef.current) {
                animationRef.current.stop();
            }
        };
    }, []);

    const handleFocus = () => {
        setIsFocused(true);
        hapticFeedback.light();
        if (animationRef.current) {
            animationRef.current.stop();
        }
        animationRef.current = Animated.spring(scaleAnim, {
            toValue: 1.02,
            friction: 8,
            tension: 40,
            useNativeDriver: true,
        });
        animationRef.current.start();
    };

    const handleBlur = () => {
        setIsFocused(false);
        if (animationRef.current) {
            animationRef.current.stop();
        }
        animationRef.current = Animated.spring(scaleAnim, {
            toValue: 1,
            friction: 8,
            tension: 40,
            useNativeDriver: true,
        });
        animationRef.current.start();
    };

    const handleClear = () => {
        hapticFeedback.light();
        onChangeText('');
    };

    return (
        <Animated.View style={[styles.container, { transform: [{ scale: scaleAnim }] }]}>
            <BlurView
                intensity={themed.glass.blur}
                tint={themed.blurTint}
                style={[
                    styles.searchContainer,
                    {
                        backgroundColor: themed.glass.background,
                        borderColor: isFocused ? themed.accent.primary : themed.glass.border,
                    },
                ]}
            >
                <IconSymbol 
                    name="magnifyingglass" 
                    size={20} 
                    color={isFocused ? themed.accent.primary : themed.text.tertiary} 
                />
                <TextInput
                    style={[
                        styles.input,
                        { 
                            color: themed.text.primary,
                            fontFamily: 'System',
                        },
                    ]}
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor={themed.text.tertiary}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    returnKeyType="search"
                    autoCapitalize="none"
                    autoCorrect={false}
                />
                {value.length > 0 && (
                    <TouchableOpacity onPress={handleClear} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                        <IconSymbol 
                            name="xmark.circle.fill" 
                            size={20} 
                            color={themed.text.tertiary} 
                        />
                    </TouchableOpacity>
                )}
            </BlurView>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        borderRadius: borderRadius.xl,
        borderWidth: 2,
        gap: spacing.sm,
        overflow: 'hidden',
    },
    input: {
        flex: 1,
        fontSize: fontSize.lg,
        padding: spacing.sm,
    },
});

