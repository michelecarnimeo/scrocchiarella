import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import { Animated, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFadeSlideIn } from '../utils/animations';
import { CategoryCardSkeleton } from './skeleton-loader';
import { useThemedStyles } from './theme-context';

const CATEGORIE = [
    { nome: 'Pizze', descrizione: 'Le nostre pizze classiche e gourmet', emoji: '🍕' },
    { nome: 'Antipasti', descrizione: 'Frittini, bruschette e sfizi', emoji: '🥟' },
    { nome: 'Pane & Focacce', descrizione: 'Focacce, pucce e panini artigianali', emoji: '🥖' },
    // Puoi aggiungere altre categorie qui
];

// Componente animato per ogni card
const AnimatedCard: React.FC<{ item: typeof CATEGORIE[0], index: number, onPress: () => void, themed: any }> = ({ item, index, onPress, themed }) => {
    const { opacity, translateY } = useFadeSlideIn(500, index * 100);  // Ritardo incrementale per effetto cascata

    return (
        <Animated.View style={{ opacity, transform: [{ translateY }] }}>
            <TouchableOpacity
                activeOpacity={0.85}
                onPress={onPress}
            >
                <BlurView intensity={themed.glass.blur} tint={themed.blurTint} style={[styles.card]}>
                    <Text style={styles.emoji}>{item.emoji}</Text>
                    <Text style={[styles.title, { color: themed.accent.primary, ...themed.textShadow.sm }]}>{item.nome}</Text>
                    <Text style={[styles.desc, { color: themed.text.secondary }]}>{item.descrizione}</Text>
                </BlurView>
            </TouchableOpacity>
        </Animated.View>
    );
};

const MenuCategorie: React.FC<{ onSelect: (categoria: string) => void }> = ({ onSelect }) => {
    const themed = useThemedStyles();
    
    // Fallback per i colori del gradiente (fix Android)
    const fallbackColors = ['#ffe4cc', '#ffd4a3', '#ffb366'] as const;
    const gradientColors: readonly [string, string, ...string[]] = themed.gradient || fallbackColors;
    
    const headerAnim = useFadeSlideIn(600, 0);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Simula caricamento da API
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 1200);

        return () => clearTimeout(timer);
    }, []);

    return (
        <LinearGradient
            colors={gradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.container}
        >
            <Animated.View style={{ opacity: headerAnim.opacity, transform: [{ translateY: headerAnim.translateY }] }}>
                <BlurView intensity={20} tint={themed.blurTint} style={styles.headerBlur}>
                    <Text style={[styles.menuTitle, { color: themed.text.primary, ...themed.textShadow.md }]}>🍕 Scopri il nostro menù</Text>
                    <Text style={[styles.menuDesc, { color: themed.text.secondary }]}>
                        Ingredienti freschi, passione artigianale e tradizione pugliese. Scegli la categoria e lasciati tentare!
                    </Text>
                </BlurView>
            </Animated.View>
            
            {isLoading ? (
                // Mostra skeleton durante caricamento
                <View style={{ paddingBottom: 120, paddingTop: 12 }}>
                    <CategoryCardSkeleton />
                    <CategoryCardSkeleton />
                    <CategoryCardSkeleton />
                </View>
            ) : (
                // Mostra dati reali
                <FlatList
                    data={CATEGORIE}
                    keyExtractor={item => item.nome}
                    renderItem={({ item, index }) => (
                        <AnimatedCard 
                            item={item} 
                            index={index}
                            onPress={() => onSelect(item.nome)}
                            themed={themed}
                        />
                    )}
                    contentContainerStyle={{ paddingBottom: 120, paddingTop: 12 }}
                />
            )}
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
    },
    headerBlur: {
        padding: 16,
        borderRadius: 20,
        marginBottom: 16,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.3)',
        overflow: 'hidden',
    },
    menuTitle: {
        fontSize: 30,
        fontWeight: '900',
        textAlign: 'center',
        marginBottom: 8,
        letterSpacing: 1.5,
        fontFamily: 'System',
    },
    menuDesc: {
        fontSize: 17,
        textAlign: 'center',
        fontFamily: 'System',
    },
    card: {
        marginBottom: 28,
        marginHorizontal: 4,
        paddingVertical: 36,
        paddingHorizontal: 24,
        borderRadius: 32,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.35)',
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 20,
        shadowOffset: { width: 0, height: 10 },
        elevation: 12,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    emoji: {
        fontSize: 44,
        marginBottom: 10,
        textShadowColor: 'rgba(0, 0, 0, 0.1)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    title: {
        fontSize: 34,
        fontWeight: 'bold',
        fontFamily: 'System',
        marginBottom: 10,
        letterSpacing: 1.5,
    },
    desc: {
        fontSize: 18,
        fontFamily: 'System',
        textAlign: 'center',
        marginBottom: 2,
    },
});

export default MenuCategorie;
