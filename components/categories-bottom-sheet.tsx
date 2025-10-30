import { BlurView } from 'expo-blur';
import React from 'react';
import { Animated, Dimensions, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MastrociccioColors } from '../constants/mastrociccio-colors';
import { borderRadius, fontSize, fontWeight, spacing } from '../constants/styles';
import { hapticFeedback } from '../utils/haptics';
import { useThemedStyles } from './theme-context';

interface Category {
    id: string;
    label: string;
    emoji: string;
    count: number;
    color: string;
}

interface CategoriesBottomSheetProps {
    visible: boolean;
    categories: Category[];
    onSelectCategory: (categoryId: string) => void;
    onClose: () => void;
}

const { height, width } = Dimensions.get('window');
const SHEET_HEIGHT = height * 0.85; // 85% dello schermo per mostrare tutte le categorie

export const CategoriesBottomSheet: React.FC<CategoriesBottomSheetProps> = ({
    visible,
    categories,
    onSelectCategory,
    onClose,
}) => {
    const themed = useThemedStyles();
    const slideAnim = React.useRef(new Animated.Value(SHEET_HEIGHT)).current;
    const overlayOpacity = React.useRef(new Animated.Value(0)).current;
    
    // Usa useMemo per creare animazioni dinamicamente in base al numero di categorie
    const cardAnims = React.useMemo(() => 
        categories.map(() => new Animated.Value(0)),
        [categories.length]
    );

    React.useEffect(() => {
        const animations: Animated.CompositeAnimation[] = [];

        if (visible) {
            // Animazione slide up del sheet
            const slideAnimation = Animated.spring(slideAnim, {
                toValue: 0,
                useNativeDriver: true,
                tension: 65,
                friction: 11,
            });
            animations.push(slideAnimation);
            slideAnimation.start();

            // Animazione fade-in overlay
            const overlayAnimation = Animated.timing(overlayOpacity, {
                toValue: 1,
                duration: 300,
                useNativeDriver: true,
            });
            animations.push(overlayAnimation);
            overlayAnimation.start();

            // Animazione stagger delle card (una dopo l'altra)
            const cardAnimations = categories.map((_, index) => 
                Animated.spring(cardAnims[index], {
                    toValue: 1,
                    delay: index * 50, // 50ms di ritardo tra ogni card
                    useNativeDriver: true,
                    tension: 80,
                    friction: 10,
                })
            );
            const staggerAnimation = Animated.stagger(50, cardAnimations);
            animations.push(staggerAnimation);
            staggerAnimation.start();
        } else {
            // Reset animazioni quando si chiude
            const overlayAnimation = Animated.timing(overlayOpacity, {
                toValue: 0,
                duration: 200,
                useNativeDriver: true,
            });
            animations.push(overlayAnimation);
            overlayAnimation.start();

            const slideAnimation = Animated.spring(slideAnim, {
                toValue: SHEET_HEIGHT,
                useNativeDriver: true,
                tension: 65,
                friction: 11,
            });
            animations.push(slideAnimation);
            slideAnimation.start();

            // Reset card animations
            cardAnims.forEach(anim => {
                try {
                    anim.setValue(0);
                } catch (e) {
                    // Ignora errori se l'animazione non esiste più
                }
            });
        }

        // Cleanup: ferma tutte le animazioni quando il componente viene smontato
        return () => {
            animations.forEach(anim => {
                try {
                    anim.stop();
                } catch (e) {
                    // Ignora errori se l'animazione è già terminata
                }
            });
        };
    }, [visible]);

    const handleCategoryPress = (categoryId: string, index: number) => {
        hapticFeedback.medium();
        
        // Animazione di pressione sulla card
        const pressAnimation = Animated.sequence([
            Animated.timing(cardAnims[index], {
                toValue: 0.9,
                duration: 100,
                useNativeDriver: true,
            }),
            Animated.timing(cardAnims[index], {
                toValue: 1,
                duration: 100,
                useNativeDriver: true,
            }),
        ]);
        
        try {
            pressAnimation.start(({ finished }) => {
                try {
                    if (finished) {
                        onSelectCategory(categoryId);
                        onClose();
                    }
                } catch (e) {
                    // Ignora errori nel callback
                }
            });
        } catch (e) {
            // Se l'animazione fallisce, esegui comunque l'azione
            onSelectCategory(categoryId);
            onClose();
        }
    };

    if (!visible) return null;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            {/* Overlay scuro animato */}
            <TouchableOpacity 
                style={styles.overlay} 
                activeOpacity={1} 
                onPress={onClose}
            >
                <Animated.View style={[StyleSheet.absoluteFill, { opacity: overlayOpacity }]}>
                    <View style={[styles.overlayBackground, { 
                        backgroundColor: themed?.isDark ? 'rgba(0, 0, 0, 0.7)' : 'rgba(0, 0, 0, 0.5)' 
                    }]} />
                </Animated.View>
            </TouchableOpacity>

            {/* Bottom Sheet */}
            <Animated.View 
                style={[
                    styles.sheetContainer,
                    {
                        height: SHEET_HEIGHT,
                        transform: [{ translateY: slideAnim }],
                    }
                ]}
            >
                <BlurView
                    intensity={themed?.glass.blur || 20}
                    tint={themed?.blurTint || 'dark'}
                    style={[
                        styles.sheetContent,
                        {
                            backgroundColor: themed?.glass.background || 'rgba(18, 18, 18, 0.95)',
                            borderColor: themed?.glass.border || 'rgba(255, 107, 53, 0.2)',
                        }
                    ]}
                >
                    {/* Swipe Indicator */}
                    <View style={styles.swipeIndicatorContainer}>
                        <View style={[styles.swipeIndicator, {
                            backgroundColor: themed?.text?.secondary || '#999',
                        }]} />
                    </View>

                    {/* Header */}
                    <View style={styles.header}>
                        <Text style={[styles.headerTitle, { color: themed?.text?.primary || '#fff' }]}>
                            🎯 Esplora Categorie
                        </Text>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <Text style={[styles.closeIcon, { color: themed?.text?.secondary || '#999' }]}>✕</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Griglia Categorie Scrollabile */}
                    <ScrollView 
                        showsVerticalScrollIndicator={true}
                        contentContainerStyle={styles.scrollContent}
                        bounces={true}
                        alwaysBounceVertical={true}
                    >
                        <View style={styles.gridContainer}>
                            {categories.map((category, index) => {
                                const cardScale = cardAnims[index]?.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [0.8, 1],
                                }) || new Animated.Value(1);

                                const cardOpacity = cardAnims[index] || new Animated.Value(1);

                                return (
                                    <Animated.View
                                        key={category.id}
                                        style={[
                                            styles.categoryCardWrapper,
                                            {
                                                opacity: cardOpacity,
                                                transform: [{ scale: cardScale }],
                                            }
                                        ]}
                                    >
                                        <TouchableOpacity
                                            activeOpacity={0.8}
                                            onPress={() => handleCategoryPress(category.id, index)}
                                            style={{ flex: 1 }}
                                        >
                                            <BlurView
                                                intensity={(themed?.glass.blur || 20) + 10}
                                                tint={themed?.blurTint || 'dark'}
                                                style={[
                                                    styles.categoryCard,
                                                    {
                                                        backgroundColor: themed?.isDark 
                                                            ? 'rgba(255, 255, 255, 0.05)' 
                                                            : 'rgba(255, 255, 255, 0.8)',
                                                        borderColor: category.color,
                                                    }
                                                ]}
                                            >
                                                {/* Emoji Grande */}
                                                <Text style={styles.categoryEmoji}>{category.emoji}</Text>

                                                {/* Nome Categoria */}
                                                <Text style={[styles.categoryName, { color: themed?.text?.primary || '#fff' }]}>
                                                    {category.label}
                                                </Text>

                                                {/* Badge Conteggio */}
                                                <View style={[styles.countBadge, { backgroundColor: category.color }]}>
                                                    <Text style={styles.countText}>{category.count}</Text>
                                                </View>

                                                {/* Decorazione angolo */}
                                                <View style={[styles.cornerDecoration, { backgroundColor: category.color }]} />
                                            </BlurView>
                                        </TouchableOpacity>
                                    </Animated.View>
                                );
                            })}
                        </View>
                    </ScrollView>
                </BlurView>
            </Animated.View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    overlayBackground: {
        flex: 1,
    },
    sheetContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        borderTopLeftRadius: borderRadius.xl,
        borderTopRightRadius: borderRadius.xl,
        overflow: 'hidden',
    },
    sheetContent: {
        flex: 1,
        borderTopLeftRadius: borderRadius.xl,
        borderTopRightRadius: borderRadius.xl,
        borderTopWidth: 2,
        borderLeftWidth: 1,
        borderRightWidth: 1,
        paddingHorizontal: spacing.md,
        paddingBottom: spacing.lg,
    },
    swipeIndicatorContainer: {
        width: '100%',
        alignItems: 'center',
        paddingTop: spacing.sm,
        paddingBottom: spacing.md,
    },
    swipeIndicator: {
        width: 40,
        height: 4,
        borderRadius: 2,
        opacity: 0.5,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 107, 53, 0.2)',
        marginBottom: spacing.md,
    },
    headerTitle: {
        fontSize: fontSize.xxl,
        fontWeight: fontWeight.bold,
    },
    closeButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    closeIcon: {
        fontSize: 24,
    },
    scrollContent: {
        paddingBottom: spacing.xxxl + spacing.xl,
    },
    gridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    categoryCardWrapper: {
        width: '48.5%', // 2 colonne
        marginBottom: spacing.md,
    },
    categoryCard: {
        paddingVertical: spacing.lg,
        paddingHorizontal: spacing.sm,
        borderRadius: borderRadius.lg,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
        minHeight: 110,
        shadowColor: MastrociccioColors.arancione,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.15,
        shadowRadius: 6,
        elevation: 4,
    },
    categoryEmoji: {
        fontSize: 36,
        marginBottom: spacing.xs,
    },
    categoryName: {
        fontSize: fontSize.md,
        fontWeight: fontWeight.semibold,
        marginBottom: spacing.xs,
        textAlign: 'center',
    },
    countBadge: {
        paddingHorizontal: spacing.xs + 2,
        paddingVertical: 2,
        borderRadius: borderRadius.sm,
        marginTop: 2,
        minWidth: 28,
    },
    countText: {
        color: '#fff',
        fontSize: fontSize.xs,
        fontWeight: fontWeight.bold,
        textAlign: 'center',
    },
    cornerDecoration: {
        position: 'absolute',
        top: 0,
        right: 0,
        width: 20,
        height: 20,
        borderBottomLeftRadius: borderRadius.md,
        opacity: 0.3,
    },
});

