import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import pizzeData from '../assets/pizze.json';
import { hapticFeedback } from '../utils/haptics';
import { useCarrello } from './carrello-context';
import { FilterChips, FilterOption } from './filter-chips';
import { PizzaDetailBottomSheet } from './pizza-detail-bottom-sheet';
import { usePreferiti } from './preferiti-context';
import { SearchBar } from './search-bar';
import { PizzaCardSkeleton } from './skeleton-loader';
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

interface PizzaListProps {
    categoria?: string;
    onBack?: () => void;
}

const PizzaList: React.FC<PizzaListProps> = ({ categoria, onBack }) => {
    const [pizze, setPizze] = useState<Pizza[]>([]);
    const [selectedPizza, setSelectedPizza] = useState<Pizza | null>(null);
    const [isBottomSheetVisible, setIsBottomSheetVisible] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedBadge, setSelectedBadge] = useState<string>('all');
    const [isLoading, setIsLoading] = useState(true);
    const { carrello, aggiungiPizza } = useCarrello();
    const { isPizzaPreferita, togglePreferito } = usePreferiti();
    const themed = useThemedStyles();
    
    // Fallback per i colori del gradiente (fix Android)
    const fallbackColors = ['#ffe4cc', '#ffd4a3', '#ffb366'] as const;
    const gradientColors: readonly [string, string, ...string[]] = themed.gradient || fallbackColors;

    useEffect(() => {
        // Simula caricamento da API
        const timer = setTimeout(() => {
            setPizze(pizzeData);
            setIsLoading(false);
        }, 800);

        return () => clearTimeout(timer);
    }, []);

    // Filtri disponibili basati sui badge
    const badgeFilters: FilterOption[] = useMemo(() => [
        { id: 'all', label: 'Tutte', emoji: '🍕' },
        { id: 'CLASSICA', label: 'Classiche', emoji: '🔥' },
        { id: 'PICCANTE', label: 'Piccanti', emoji: '🌶️' },
        { id: 'GOURMET', label: 'Gourmet', emoji: '🧀' },
        { id: 'VEGGIE', label: 'Veggie', emoji: '🌱' },
        { id: 'PREMIUM', label: 'Premium', emoji: '🍄' },
    ], []);

    const aggiungiAlCarrello = (pizza: Pizza) => {
        hapticFeedback.medium();
        aggiungiPizza(pizza);
        Alert.alert('Aggiunta al carrello', `${pizza.nome} è stata aggiunta al carrello.`);
    };

    const handlePizzaPress = (pizza: Pizza) => {
        hapticFeedback.light();
        setSelectedPizza(pizza);
        setIsBottomSheetVisible(true);
    };

    const handleBottomSheetClose = () => {
        setIsBottomSheetVisible(false);
        setTimeout(() => setSelectedPizza(null), 300);
    };

    const handleAddFromBottomSheet = (pizza: Pizza, quantity: number) => {
        for (let i = 0; i < quantity; i++) {
            aggiungiPizza(pizza);
        }
        Alert.alert('Aggiunta al carrello', `${quantity}x ${pizza.nome} aggiunte al carrello!`);
    };

    // Filtra le pizze con search, badge e categoria
    const pizzeFiltrate = useMemo(() => {
        let filtered = categoria ? pizze.filter(p => p.categoria === categoria) : pizze;

        // Filtro per search query
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(p => 
                p.nome.toLowerCase().includes(query) || 
                p.ingredienti.toLowerCase().includes(query)
            );
        }

        // Filtro per badge
        if (selectedBadge !== 'all') {
            filtered = filtered.filter(p => p.badge && p.badge.includes(selectedBadge));
        }

        return filtered;
    }, [pizze, categoria, searchQuery, selectedBadge]);

    return (
        <LinearGradient
            colors={gradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.container}
        >
            {onBack && (
                <TouchableOpacity onPress={onBack} style={styles.backButton}>
                    <BlurView 
                        intensity={themed.glass.blur} 
                        tint={themed.blurTint} 
                        style={[
                            styles.backButtonBlur,
                            {
                                backgroundColor: themed.glass.background,
                                borderColor: themed.glass.border,
                            }
                        ]}
                    >
                        <Text style={[styles.backButtonText, { color: themed.text.primary }]}>
                            ← Torna alle categorie
                        </Text>
                    </BlurView>
                </TouchableOpacity>
            )}
            <BlurView 
                intensity={20} 
                tint={themed.blurTint} 
                style={[
                    styles.headerBlur,
                    {
                        backgroundColor: themed.glass.background,
                        borderColor: themed.glass.border,
                    }
                ]}
            >
                <Text style={[styles.title, { color: themed.text.primary, ...themed.textShadow.md }]}>
                    🍕 Menù {categoria || 'Pizze'}
                </Text>
            </BlurView>

            {/* Search Bar */}
            <SearchBar 
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Cerca pizza o ingredienti..."
            />

            {/* Filtri Badge */}
            <FilterChips 
                filters={badgeFilters}
                selectedFilter={selectedBadge}
                onSelectFilter={setSelectedBadge}
            />

            {isLoading ? (
                // Mostra skeleton durante caricamento
                <View>
                    <PizzaCardSkeleton />
                    <PizzaCardSkeleton />
                    <PizzaCardSkeleton />
                    <PizzaCardSkeleton />
                </View>
            ) : (
                <FlatList
                    data={pizzeFiltrate}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => {
                        const carrelloItem = carrello.find(c => c.pizza.id === item.id);
                        return (
                            <TouchableOpacity 
                                activeOpacity={0.9}
                                onPress={() => handlePizzaPress(item)}
                            >
                            <BlurView 
                                intensity={themed.glass.blur} 
                                tint={themed.blurTint} 
                                style={[
                                    styles.card,
                                    {
                                        backgroundColor: themed.glass.background,
                                        borderColor: themed.glass.border,
                                    }
                                ]}
                            >
                            <View style={styles.cardContent}>
                                {/* Immagine Pizza */}
                                {item.immagine && (
                                    <View style={styles.imageContainer}>
                                        <Image
                                            source={{ uri: item.immagine }}
                                            style={styles.pizzaImage}
                                            contentFit="cover"
                                            transition={300}
                                            placeholder={require('../assets/images/partial-react-logo.png')}
                                        />
                                        {item.badge && (
                                            <View style={[styles.badge, { backgroundColor: themed.accent.primary }]}>
                                                <Text style={styles.badgeText}>{item.badge}</Text>
                                            </View>
                                        )}
                                    </View>
                                )}
                                
                                {/* Info Pizza */}
                                <View style={styles.infoContainer}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                                        <Text style={[styles.pizzaName, { color: themed.text.primary, flex: 1 }]}>
                                            {item.nome}
                                        </Text>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                            {/* Pulsante Preferito */}
                                            <TouchableOpacity
                                                onPress={(e) => {
                                                    e.stopPropagation();
                                                    hapticFeedback.selection();
                                                    togglePreferito(item);
                                                }}
                                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                            >
                                                <Text style={{ fontSize: 22 }}>
                                                    {isPizzaPreferita(item.id) ? '❤️' : '🤍'}
                                                </Text>
                                            </TouchableOpacity>
                                            {carrelloItem && carrelloItem.quantita > 0 && (
                                                <View style={[styles.quantityBadge, { backgroundColor: themed.accent.secondary }]}>
                                                    <Text style={[styles.quantityText, { color: themed.isDark ? '#2d1e14' : '#faf8f5' }]}>
                                                        ✔ {carrelloItem.quantita}
                                                    </Text>
                                                </View>
                                            )}
                                        </View>
                                    </View>
                                    <Text style={[styles.pizzaIngredients, { color: themed.text.secondary }]} numberOfLines={2}>
                                        {item.ingredienti}
                                    </Text>
                                    <Text style={[styles.pizzaPrice, { color: themed.accent.secondary }]}>
                                        € {item.prezzo.toFixed(2)}
                                    </Text>
                                    <TouchableOpacity 
                                        style={[
                                            styles.addButton,
                                            { 
                                                backgroundColor: themed.accent.primary,
                                                borderColor: themed.glass.border,
                                            }
                                        ]} 
                                        onPress={() => aggiungiAlCarrello(item)}
                                    >
                                        <Text style={[styles.addButtonText, { color: themed.isDark ? '#2d1e14' : '#faf8f5' }]}>
                                            + Aggiungi
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </BlurView>
                        </TouchableOpacity>
                    );
                }}
                contentContainerStyle={{ paddingBottom: 180 }}
            />
            )}
            <BlurView 
                intensity={80} 
                tint={themed.blurTint} 
                style={[
                    styles.cartSummary,
                    {
                        backgroundColor: themed.glass.background,
                        borderColor: themed.glass.border,
                    }
                ]}
            >
                <Text style={[styles.cartTitle, { color: themed.text.primary, ...themed.textShadow.sm }]}>
                    🛒 Carrello: {carrello.reduce((sum, c) => sum + c.quantita, 0)} pizze
                </Text>
            </BlurView>

            {/* Bottom Sheet Dettagli Pizza */}
            <PizzaDetailBottomSheet
                pizza={selectedPizza}
                isVisible={isBottomSheetVisible}
                onClose={handleBottomSheetClose}
                onAddToCart={handleAddFromBottomSheet}
            />
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
    },
    backButton: {
        marginBottom: 12,
    },
    backButtonBlur: {
        padding: 12,
        borderRadius: 12,
        borderWidth: 1.5,
        overflow: 'hidden',
    },
    backButtonText: {
        fontSize: 16,
        fontWeight: '600',
        fontFamily: 'System',
        textAlign: 'center',
    },
    headerBlur: {
        padding: 12,
        borderRadius: 16,
        marginBottom: 16,
        borderWidth: 1.5,
        overflow: 'hidden',
    },
    title: {
        fontSize: 28,
        fontWeight: '900',
        textAlign: 'center',
        letterSpacing: 1,
        fontFamily: 'System',
    },
    card: {
        marginBottom: 22,
        marginHorizontal: 4,
        padding: 0,
        borderRadius: 18,
        shadowColor: '#8b7355',
        shadowOpacity: 0.18,
        shadowRadius: 15,
        shadowOffset: { width: 0, height: 8 },
        elevation: 8,
        borderWidth: 1.5,
        overflow: 'hidden',
    },
    cardContent: {
        flexDirection: 'row',
    },
    imageContainer: {
        width: 140,
        height: 160,
        position: 'relative',
    },
    pizzaImage: {
        width: '100%',
        height: '100%',
    },
    badge: {
        position: 'absolute',
        top: 8,
        left: 8,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.3)',
    },
    badgeText: {
        color: '#faf8f5',
        fontSize: 10,
        fontWeight: 'bold',
        fontFamily: 'System',
    },
    infoContainer: {
        flex: 1,
        padding: 14,
        justifyContent: 'space-between',
    },
    quantityBadge: {
        borderRadius: 12,
        paddingHorizontal: 8,
        paddingVertical: 2,
        marginLeft: 8,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.4)',
    },
    quantityText: {
        fontWeight: 'bold',
        fontSize: 15,
        fontFamily: 'System',
    },
    pizzaName: {
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: 'System',
        letterSpacing: 0.3,
    },
    pizzaIngredients: {
        fontSize: 13,
        marginTop: 2,
        marginBottom: 8,
        fontFamily: 'System',
        lineHeight: 18,
    },
    pizzaPrice: {
        fontSize: 20,
        marginBottom: 10,
        fontWeight: 'bold',
        fontFamily: 'System',
    },
    addButton: {
        padding: 10,
        borderRadius: 10,
        borderWidth: 1.5,
    },
    addButtonText: {
        fontWeight: 'bold',
        textAlign: 'center',
        fontSize: 16,
        fontFamily: 'System',
    },
    cartSummary: {
        position: 'absolute',
        bottom: 100,
        left: 20,
        right: 20,
        padding: 14,
        borderRadius: 16,
        borderWidth: 1.5,
        overflow: 'hidden',
        shadowColor: '#8b7355',
        shadowOpacity: 0.3,
        shadowRadius: 15,
        shadowOffset: { width: 0, height: 8 },
        elevation: 10,
    },
    cartTitle: {
        fontSize: 17,
        fontWeight: 'bold',
        textAlign: 'center',
        fontFamily: 'System',
    },
});

export default PizzaList;
