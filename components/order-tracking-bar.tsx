import { BlurView } from 'expo-blur';
import { useRouter } from 'expo-router';
import React from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFadeSlideIn } from '../utils/animations';
import { hapticFeedback } from '../utils/haptics';
import { StatoOrdine, useOrdini } from './ordini-context';
import { useThemedStyles } from './theme-context';

const STATI_EMOJI: Record<StatoOrdine, string> = {
  ricevuto: '📝',
  preparazione: '👨‍🍳',
  in_forno: '🔥',
  pronto: '✅',
  in_consegna: '🚗',
  completato: '🎉',
};

const STATI_LABEL: Record<StatoOrdine, string> = {
  ricevuto: 'Ricevuto',
  preparazione: 'In Preparazione',
  in_forno: 'In Forno',
  pronto: 'Pronto!',
  in_consegna: 'In Consegna',
  completato: 'Completato',
};

const STATI_LABEL_SHORT: Record<StatoOrdine, string> = {
  ricevuto: 'Ricevuto',
  preparazione: 'Prep.',
  in_forno: 'In Forno',
  pronto: 'Pronto!',
  in_consegna: 'In Cons.',
  completato: 'OK',
};

export const OrderTrackingBar: React.FC = () => {
  const themed = useThemedStyles();
  const router = useRouter();
  const { ordiniAttivi } = useOrdini();
  const fadeAnim = useFadeSlideIn(400, 0);

  // Prendi l'ordine attivo più recente
  const ordineAttivo = ordiniAttivi.length > 0 ? ordiniAttivi[0] : null;

  const formatTempo = (stato: StatoOrdine): string => {
    const tempi: Record<StatoOrdine, number> = {
      ricevuto: 25,
      preparazione: 15,
      in_forno: 8,
      pronto: 0,
      in_consegna: 10,
      completato: 0,
    };
    const minuti = tempi[stato];
    if (minuti === 0) return '';
    if (minuti < 60) return `~${minuti} min`;
    return `~${Math.floor(minuti / 60)}h`;
  };

  const getBarColor = (stato: StatoOrdine): string => {
    switch (stato) {
      case 'pronto':
        return '#2ecc71';
      case 'in_forno':
        return '#e74c3c';
      case 'preparazione':
        return '#f39c12';
      case 'in_consegna':
        return '#9b59b6';
      default:
        return themed.accent.primary;
    }
  };

  if (!ordineAttivo || ordineAttivo.stato === 'completato') {
    return null;
  }

  const barColor = getBarColor(ordineAttivo.stato);
  const tempo = formatTempo(ordineAttivo.stato);
  const ordineIdShort = ordineAttivo.id.replace('ORD-', '');

  return (
    <Animated.View 
      style={[
        styles.container,
        {
          opacity: fadeAnim.opacity,
          transform: [{ translateY: fadeAnim.translateY }],
        }
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => {
          hapticFeedback.light();
          router.push('/(tabs)/ordini');
        }}
        style={styles.touchable}
      >
        <BlurView
          intensity={themed.glass.blur}
          tint={themed.blurTint}
          style={[
            styles.blurContainer,
            {
              backgroundColor: themed.glass.background,
              borderColor: barColor,
            }
          ]}
        >
          {/* Barra colorata laterale */}
          <View style={[styles.statusStrip, { backgroundColor: barColor }]} />

          {/* Contenuto */}
          <View style={styles.content}>
            {/* Status Icon + Label */}
            <View style={styles.statusSection}>
              <Text style={styles.statusEmoji}>{STATI_EMOJI[ordineAttivo.stato]}</Text>
              <Text style={[styles.statusLabel, { color: barColor }]} numberOfLines={1}>
                {STATI_LABEL_SHORT[ordineAttivo.stato]}
              </Text>
            </View>

            {/* Divider */}
            <View style={[styles.divider, { backgroundColor: themed.glass.border }]} />

            {/* Order ID */}
            <View style={styles.orderSection}>
              <Text style={[styles.orderId, { color: themed.text.primary }]} numberOfLines={1}>
                #{ordineIdShort}
              </Text>
            </View>

            {/* Tempo stimato */}
            {tempo && (
              <>
                <View style={[styles.divider, { backgroundColor: themed.glass.border }]} />
                <View style={styles.timeSection}>
                  <Text style={[styles.time, { color: themed.text.secondary }]}>
                    {tempo}
                  </Text>
                </View>
              </>
            )}

            {/* Arrow */}
            <View style={styles.arrowSection}>
              <Text style={[styles.arrow, { color: themed.text.tertiary }]}>▶</Text>
            </View>
          </View>

          {/* Progress bar (opzionale, sotto) */}
          <View style={[styles.progressContainer, { backgroundColor: themed.glass.border }]}>
            <View 
              style={[
                styles.progressBar, 
                { 
                  backgroundColor: barColor,
                  width: getProgressPercentage(ordineAttivo.stato),
                }
              ]} 
            />
          </View>
        </BlurView>
      </TouchableOpacity>
    </Animated.View>
  );
};

const getProgressPercentage = (stato: StatoOrdine): string => {
  const progress: Record<StatoOrdine, string> = {
    ricevuto: '15%',
    preparazione: '40%',
    in_forno: '70%',
    pronto: '95%',
    in_consegna: '85%',
    completato: '100%',
  };
  return progress[stato];
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    elevation: 1000,
  },
  touchable: {
    width: '100%',
  },
  blurContainer: {
    flexDirection: 'column',
    borderBottomWidth: 2,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  statusStrip: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    paddingLeft: 16,
    minHeight: 48,
  },
  statusSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minWidth: 100,
  },
  statusEmoji: {
    fontSize: 18,
  },
  statusLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    fontFamily: 'System',
  },
  divider: {
    width: 1,
    height: 20,
    marginHorizontal: 10,
  },
  orderSection: {
    flex: 1,
  },
  orderId: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: 'System',
  },
  timeSection: {
    minWidth: 60,
  },
  time: {
    fontSize: 13,
    fontWeight: '500',
    fontFamily: 'System',
  },
  arrowSection: {
    marginLeft: 8,
  },
  arrow: {
    fontSize: 12,
  },
  progressContainer: {
    height: 3,
    width: '100%',
  },
  progressBar: {
    height: '100%',
    borderRadius: 2,
  },
});

