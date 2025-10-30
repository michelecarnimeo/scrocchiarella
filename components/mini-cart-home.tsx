import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { hapticFeedback } from '../utils/haptics';
import { useCarrello } from './carrello-context';
import { useThemedStyles } from './theme-context';

export const MiniCartHome: React.FC = () => {
  const themed = useThemedStyles();
  const { carrello, totale } = useCarrello();
  const router = useRouter();

  if (carrello.length === 0) return null;

  const itemsToShow = carrello.slice(0, 3);
  const remainingItems = carrello.length - 3;

  const handleGoToCart = () => {
    hapticFeedback.medium();
    router.push('/(tabs)/carrello');
  };

  return (
    <View style={styles.container}>
      <BlurView 
        intensity={themed.glass.blur * 1.2} 
        tint={themed.blurTint}
        style={[
          styles.card,
          {
            backgroundColor: themed.glass.background,
            borderColor: themed.accent.primary,
          }
        ]}
      >
        <LinearGradient
          colors={(themed.isDark 
            ? ['rgba(255, 107, 53, 0.15)', 'rgba(139, 115, 85, 0.1)']
            : ['rgba(255, 107, 53, 0.1)', 'rgba(255, 255, 255, 0.3)']
          ) as const}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.icon}>🛒</Text>
            <View>
              <Text style={[styles.title, { color: themed.text.primary }]}>
                Il tuo ordine
              </Text>
              <Text style={[styles.subtitle, { color: themed.text.secondary }]}>
                {carrello.length} {carrello.length === 1 ? 'articolo' : 'articoli'}
              </Text>
            </View>
          </View>
          <View style={styles.totalBadge}>
            <Text style={styles.totalText}>€{totale.toFixed(2)}</Text>
          </View>
        </View>

        {/* Items Preview */}
        <View style={styles.itemsContainer}>
          {itemsToShow.map((item, index) => (
            <View 
              key={`${item.pizza.id}-${index}`}
              style={[
                styles.item,
                { borderBottomColor: themed.glass.border }
              ]}
            >
              {/* Immagine piccola */}
              {item.pizza.immagine && (
                <Image
                  source={{ uri: item.pizza.immagine }}
                  style={styles.itemImage}
                  contentFit="cover"
                />
              )}
              
              {/* Info */}
              <View style={styles.itemInfo}>
                <Text 
                  style={[styles.itemName, { color: themed.text.primary }]} 
                  numberOfLines={1}
                >
                  {item.pizza.nome}
                </Text>
                <Text style={[styles.itemDetails, { color: themed.text.secondary }]}>
                  Quantità: {item.quantita}
                </Text>
              </View>

              {/* Prezzo */}
              <Text style={[styles.itemPrice, { color: themed.accent.secondary }]}>
                €{(item.pizza.prezzo * item.quantita).toFixed(2)}
              </Text>
            </View>
          ))}

          {remainingItems > 0 && (
            <View style={styles.moreItems}>
              <Text style={[styles.moreItemsText, { color: themed.text.secondary }]}>
                ... e altri {remainingItems} {remainingItems === 1 ? 'articolo' : 'articoli'}
              </Text>
            </View>
          )}
        </View>

        {/* CTA Buttons */}
        <View style={styles.ctaContainer}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleGoToCart}
            style={styles.ctaButton}
          >
            <LinearGradient
              colors={['#ff6b35', '#ff8c5a'] as const}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.ctaGradient}
            >
              <Text style={styles.ctaText}>Vai al carrello →</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </BlurView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 8,
    marginVertical: 12,
  },
  card: {
    borderRadius: 20,
    borderWidth: 2,
    overflow: 'hidden',
    shadowColor: '#ff6b35',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  icon: {
    fontSize: 28,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: 'System',
  },
  subtitle: {
    fontSize: 13,
    fontFamily: 'System',
  },
  totalBadge: {
    backgroundColor: '#27ae60',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    shadowColor: '#27ae60',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  totalText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: 'System',
  },
  itemsContainer: {
    paddingHorizontal: 16,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  itemImage: {
    width: 50,
    height: 50,
    borderRadius: 10,
  },
  itemInfo: {
    flex: 1,
    gap: 2,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '600',
    fontFamily: 'System',
  },
  itemDetails: {
    fontSize: 12,
    fontFamily: 'System',
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: 'bold',
    fontFamily: 'System',
  },
  moreItems: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  moreItemsText: {
    fontSize: 13,
    fontStyle: 'italic',
    fontFamily: 'System',
  },
  ctaContainer: {
    padding: 16,
    paddingTop: 12,
  },
  ctaButton: {
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#ff6b35',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  ctaGradient: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  ctaText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'System',
  },
});

