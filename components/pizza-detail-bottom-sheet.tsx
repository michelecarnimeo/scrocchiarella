import React, { useEffect, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ingredientiData from '../assets/ingredienti.json';
import { borderRadius, spacing } from '../constants/styles';
import { hapticFeedback } from '../utils/haptics';
import { IngredientSelector, Ingrediente } from './ingredient-selector';
import { PizzaSummary } from './pizza-summary';
import { PizzaVisualizer } from './pizza-visualizer';
import { useThemedStyles } from './theme-context';

interface Pizza {
    id: number;
    nome: string;
    ingredienti: string;
    prezzo: number;
    categoria?: string;
    immagine?: string;
    badge?: string;
}

interface PizzaDetailBottomSheetProps {
    pizza: Pizza | null;
    isVisible: boolean;
    onClose: () => void;
    onAddToCart: (pizza: Pizza, quantity: number) => void;
}

export const PizzaDetailBottomSheet: React.FC<PizzaDetailBottomSheetProps> = ({
    pizza,
    isVisible,
    onClose,
    onAddToCart,
}) => {
    const themed = useThemedStyles();
    const [quantita, setQuantita] = useState(1);
    const [ingredientiSelezionatiIds, setIngredientiSelezionatiIds] = useState<number[]>([]);
    const [ingredienti, setIngredienti] = useState<Ingrediente[]>([]);

    // Carica ingredienti disponibili
    useEffect(() => {
        setIngredienti(ingredientiData as Ingrediente[]);
    }, []);

    // Reset quando si apre/chiude o cambia pizza
    useEffect(() => {
        if (isVisible) {
            setQuantita(1);
            setIngredientiSelezionatiIds([]);
        }
    }, [isVisible, pizza?.id]);

    const toggleIngrediente = (ingredienteId: number) => {
        setIngredientiSelezionatiIds((prev) =>
            prev.includes(ingredienteId)
                ? prev.filter((id) => id !== ingredienteId)
                : [...prev, ingredienteId]
        );
    };

    const ingredientiSelezionati: Ingrediente[] = ingredienti.filter((ing) =>
        ingredientiSelezionatiIds.includes(ing.id)
    );

    const handleAddToCart = () => {
        if (pizza) {
            hapticFeedback.success();
            onAddToCart(pizza, quantita);
            onClose();
        }
    };

    if (!pizza) return null;

    return (
        <Modal
            visible={isVisible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <TouchableOpacity 
                    style={styles.backdrop} 
                    activeOpacity={1} 
                    onPress={onClose}
                />
                <View style={[styles.modalContainer, { backgroundColor: themed.backgroundColor }]}>
                    {/* Handle indicator */}
                    <View style={styles.handleContainer}>
                        <View style={[styles.handle, { backgroundColor: themed.text.tertiary }]} />
                    </View>
                    
                    <ScrollView 
                        style={styles.contentContainer} 
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.scrollContent}
                    >
                        {/* Pizza Visualizer */}
                        <PizzaVisualizer
                            pizzaImage={pizza.immagine}
                            ingredientiSelezionati={ingredientiSelezionati}
                            pizzaNome={pizza.nome}
                        />

                        {/* Ingredienti Base */}
                        <View style={styles.ingredientiBaseSection}>
                            <Text style={[styles.ingredientiBaseTitle, { color: themed.text.primary }]}>
                                🍕 Ingredienti Base
                            </Text>
                            <Text style={[styles.ingredientiBaseText, { color: themed.text.secondary }]}>
                                {pizza.ingredienti}
                            </Text>
                        </View>

                        {/* Ingredient Selector */}
                        <IngredientSelector
                            ingredienti={ingredienti}
                            ingredientiSelezionati={ingredientiSelezionatiIds}
                            onToggleIngrediente={toggleIngrediente}
                        />

                        {/* Pizza Summary */}
                        <PizzaSummary
                            prezzoBase={pizza.prezzo}
                            ingredientiSelezionati={ingredientiSelezionati}
                            quantita={quantita}
                            onQuantitaChange={setQuantita}
                            onAddToCart={handleAddToCart}
                        />
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
    },
    modalContainer: {
        maxHeight: '90%',
        borderTopLeftRadius: borderRadius.xxl,
        borderTopRightRadius: borderRadius.xxl,
        overflow: 'hidden',
    },
    handleContainer: {
        alignItems: 'center',
        paddingVertical: spacing.md,
    },
    handle: {
        width: 40,
        height: 5,
        borderRadius: borderRadius.sm,
        opacity: 0.3,
    },
    contentContainer: {
        flex: 1,
    },
    scrollContent: {
        padding: spacing.lg,
        paddingBottom: spacing.xxxl,
    },
    ingredientiBaseSection: {
        marginBottom: spacing.xl,
    },
    ingredientiBaseTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'System',
        marginBottom: spacing.sm,
    },
    ingredientiBaseText: {
        fontSize: 15,
        lineHeight: 22,
        fontFamily: 'System',
    },
});

