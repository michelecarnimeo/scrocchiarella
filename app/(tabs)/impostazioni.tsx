import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import { Alert, Animated, Easing, Modal, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { useCarrello } from '../../components/carrello-context';
import { useOrdini } from '../../components/ordini-context';
import { usePreferiti } from '../../components/preferiti-context';
import { useTavolo } from '../../components/tavolo-context';
import { ThemeMode, useTheme, useThemedStyles } from '../../components/theme-context';
import { borderRadius, commonStyles, fontSize, fontWeight, spacing } from '../../constants/styles';
import { hapticFeedback } from '../../utils/haptics';

export default function ImpostazioniScreen() {
    const { themeMode, setThemeMode } = useTheme();
    const themed = useThemedStyles();
    const { tavoloId, isRistoratore, setTavoloId, logoutRistoratore } = useTavolo();
    const { svuotaCarrello } = useCarrello();
    const { cancellaTuttiOrdini } = useOrdini();
    const { rimuoviTuttiPreferiti } = usePreferiti();
    const [notifiche, setNotifiche] = React.useState(true);
    const [showThemeOptions, setShowThemeOptions] = React.useState(false);
    const [showLanguageOptions, setShowLanguageOptions] = React.useState(false);
    const [linguaSelezionata, setLinguaSelezionata] = React.useState('italiano');
    const [showCambiaTavoloModal, setShowCambiaTavoloModal] = React.useState(false);
    const [showSuccessModal, setShowSuccessModal] = React.useState(false);
    const [showTermsModal, setShowTermsModal] = React.useState(false);
    const [showPrivacyModal, setShowPrivacyModal] = React.useState(false);
    
    // Fallback per i colori del gradiente (fix Android)
    const fallbackColors = ['#ffe4cc', '#ffd4a3', '#ffb366'] as const;
    const gradientColors: readonly [string, string, ...string[]] = themed.gradient || fallbackColors;

    // ==========================================
    // ANIMAZIONI
    // ==========================================
    
    // Theme options expand animation
    const themeExpandAnim = useRef(new Animated.Value(0)).current;
    
    // Language options expand animation
    const languageExpandAnim = useRef(new Animated.Value(0)).current;
    
    // Switch toggle animation
    const switchScaleAnim = useRef(new Animated.Value(1)).current;
    
    // Delete button shake (for emphasis)
    const deleteShakeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(themeExpandAnim, {
            toValue: showThemeOptions ? 1 : 0,
            duration: 300,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: false, // height animation
        }).start();
    }, [showThemeOptions]);

    useEffect(() => {
        Animated.timing(languageExpandAnim, {
            toValue: showLanguageOptions ? 1 : 0,
            duration: 300,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: false, // height animation
        }).start();
    }, [showLanguageOptions]);

    const animateSwitchToggle = () => {
        Animated.sequence([
            Animated.spring(switchScaleAnim, {
                toValue: 1.2,
                friction: 4,
                tension: 100,
                useNativeDriver: true,
            }),
            Animated.spring(switchScaleAnim, {
                toValue: 1,
                friction: 6,
                useNativeDriver: true,
            }),
        ]).start();
    };

    const animateDeleteButton = () => {
        Animated.sequence([
            Animated.timing(deleteShakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
            Animated.timing(deleteShakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
            Animated.timing(deleteShakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
            Animated.timing(deleteShakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
        ]).start();
    };

    const handleCancellaDati = () => {
        hapticFeedback.warning();
        animateDeleteButton();
        
        Alert.alert(
            '⚠️ Cancella Tutti i Dati',
            'Sei sicuro di voler cancellare tutti i dati?\n\nQuesto cancellerà:\n• 🛒 Carrello\n• 📦 Ordini\n• ❤️ Preferiti\n• 🪑 Tavolo assegnato\n\n⚠️ Questa azione non può essere annullata!',
            [
                { 
                    text: 'Annulla', 
                    style: 'cancel',
                    onPress: () => hapticFeedback.light()
                },
                { 
                    text: 'Cancella Tutto', 
                    style: 'destructive', 
                    onPress: () => {
                        try {
                            hapticFeedback.success();
                            
                            // Cancella tutti i dati
                            svuotaCarrello();
                            cancellaTuttiOrdini();
                            rimuoviTuttiPreferiti();
                            setTavoloId(null);
                            if (isRistoratore) {
                                logoutRistoratore();
                            }
                            
                            // Reset impostazioni locali
                            setNotifiche(true);
                            setLinguaSelezionata('italiano');
                            
                            // Feedback di successo
                            setTimeout(() => {
                                Alert.alert(
                                    '✅ Dati Cancellati', 
                                    'Tutti i dati sono stati cancellati con successo.\n\nL\'app è stata resettata allo stato iniziale.',
                                    [{ 
                                        text: 'OK',
                                        onPress: () => hapticFeedback.light()
                                    }]
                                );
                            }, 300);
                        } catch (error) {
                            hapticFeedback.error();
                            Alert.alert(
                                '❌ Errore', 
                                'Si è verificato un errore durante la cancellazione dei dati.',
                                [{ 
                                    text: 'OK',
                                    onPress: () => hapticFeedback.light()
                                }]
                            );
                        }
                    }
                }
            ]
        );
    };

    const getThemeModeLabel = () => {
        switch (themeMode) {
            case 'sistema':
                return 'Sistema';
            case 'chiaro':
                return 'Chiaro';
            case 'scuro':
                return 'Scuro';
        }
    };

    const getLanguageLabel = () => {
        switch (linguaSelezionata) {
            case 'italiano':
                return 'Italiano';
            case 'inglese':
                return 'English';
            case 'francese':
                return 'Français';
            case 'spagnolo':
                return 'Español';
            case 'tedesco':
                return 'Deutsch';
            default:
                return 'Italiano';
        }
    };

    const renderThemeOption = (mode: ThemeMode, label: string, icon: string) => (
        <TouchableOpacity 
            style={[
                styles.themeOption,
                themeMode === mode && styles.themeOptionActive
            ]}
            onPress={() => setThemeMode(mode)}
        >
            <View style={styles.themeOptionContent}>
                <Text style={styles.themeIcon}>{icon}</Text>
                <Text style={[
                    styles.themeLabel,
                    { color: themed.text.primary },
                    themeMode === mode && styles.themeLabelActive
                ]}>
                    {label}
                </Text>
            </View>
            {themeMode === mode && (
                <View style={styles.checkmark}>
                    <Text style={styles.checkmarkText}>✓</Text>
                </View>
            )}
        </TouchableOpacity>
    );

    const renderLanguageOption = (lang: string, label: string, flag: string) => (
        <TouchableOpacity 
            style={[
                styles.languageOption,
                linguaSelezionata === lang && styles.languageOptionActive
            ]}
            onPress={() => setLinguaSelezionata(lang)}
        >
            <View style={styles.languageOptionContent}>
                <Text style={styles.languageFlag}>{flag}</Text>
                <Text style={[
                    styles.languageLabel,
                    { color: themed.text.primary },
                    linguaSelezionata === lang && styles.languageLabelActive
                ]}>
                    {label}
                </Text>
            </View>
            {linguaSelezionata === lang && (
                <View style={styles.checkmark}>
                    <Text style={styles.checkmarkText}>✓</Text>
                </View>
            )}
        </TouchableOpacity>
    );

    return (
        <LinearGradient
            colors={gradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ flex: 1, backgroundColor: themed.backgroundColor }}
        >
            <ScrollView style={commonStyles.container} contentContainerStyle={{ paddingTop: 48, paddingBottom: 120 }}>
                <BlurView intensity={20} tint={themed.blurTint} style={themed.createHeaderBlur()}>
                    <Text style={[commonStyles.title, { color: themed.text.primary, ...themed.textShadow.md }]}>⚙️ Impostazioni</Text>
                </BlurView>
                
                {/* Sezione Tavolo */}
                <BlurView intensity={themed.glass.blur} tint={themed.blurTint} style={themed.createSection()}>
                    <Text style={[commonStyles.sectionTitle, { color: themed.text.primary }]}>Tavolo</Text>
                    
                    <View style={styles.settingItem}>
                        <Text style={[styles.settingLabel, { color: themed.text.primary }]}>Numero Tavolo</Text>
                        <Text style={[styles.settingValue, { color: themed.accent.primary }]}>
                            {tavoloId ? `Tavolo ${tavoloId}` : 'Non assegnato'}
                        </Text>
                    </View>

                    <View style={styles.settingItem}>
                        <Text style={[styles.settingLabel, { color: themed.text.primary }]}>Modalità</Text>
                        <Text style={[styles.settingValue, { color: themed.text.secondary }]}>
                            {isRistoratore ? 'Ristoratore' : 'Cliente'}
                        </Text>
                    </View>

                    {tavoloId && (
                        <TouchableOpacity 
                            style={styles.settingItem}
                            onPress={() => setShowCambiaTavoloModal(true)}
                        >
                            <Text style={[styles.settingLabel, { color: themed.text.primary }]}>Cambia Tavolo</Text>
                            <Text style={[styles.settingValue, { color: themed.text.secondary }]}>›</Text>
                        </TouchableOpacity>
                    )}
                </BlurView>

                {/* Sezione Preferenze */}
                <BlurView intensity={themed.glass.blur} tint={themed.blurTint} style={themed.createSection()}>
                    <Text style={[commonStyles.sectionTitle, { color: themed.text.primary }]}>Preferenze</Text>
                    
                    {/* Aspetto con opzioni espandibili */}
                    <TouchableOpacity 
                        style={styles.settingItem}
                        onPress={() => setShowThemeOptions(!showThemeOptions)}
                    >
                        <Text style={[styles.settingLabel, { color: themed.text.primary }]}>Aspetto</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                            <Text style={[styles.settingValue, { color: themed.text.secondary }]}>{getThemeModeLabel()}</Text>
                            <Text style={[styles.settingValue, { color: themed.text.secondary }]}>
                                {showThemeOptions ? '▼' : '›'}
                            </Text>
                        </View>
                    </TouchableOpacity>

                    {/* Opzioni tema (visibili solo se showThemeOptions è true) */}
                    <Animated.View
                        style={{
                            maxHeight: themeExpandAnim.interpolate({
                                inputRange: [0, 1],
                                outputRange: [0, 250], // Altezza massima delle opzioni
                            }),
                            opacity: themeExpandAnim,
                            overflow: 'hidden',
                        }}
                    >
                        <View style={styles.themeContainer}>
                            {renderThemeOption('sistema', 'Sistema', '⚙️')}
                            {renderThemeOption('chiaro', 'Chiaro', '☀️')}
                            {renderThemeOption('scuro', 'Scuro', '🌙')}
                        </View>
                    </Animated.View>
                    
                    <View style={styles.settingItem}>
                        <Text style={[styles.settingLabel, { color: themed.text.primary }]}>Notifiche</Text>
                        <Animated.View style={{ transform: [{ scale: switchScaleAnim }] }}>
                            <Switch
                                value={notifiche}
                                onValueChange={(value) => {
                                    setNotifiche(value);
                                    animateSwitchToggle();
                                }}
                                trackColor={{ false: 'rgba(200, 200, 200, 0.5)', true: 'rgba(255, 215, 0, 0.6)' }}
                                thumbColor={notifiche ? '#ffd700' : '#f4f3f4'}
                            />
                        </Animated.View>
                    </View>

                    <TouchableOpacity 
                        style={styles.settingItem}
                        onPress={() => setShowLanguageOptions(!showLanguageOptions)}
                    >
                        <Text style={[styles.settingLabel, { color: themed.text.primary }]}>Lingua</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                            <Text style={[styles.settingValue, { color: themed.text.secondary }]}>{getLanguageLabel()}</Text>
                            <Text style={[styles.settingValue, { color: themed.text.secondary }]}>
                                {showLanguageOptions ? '▼' : '›'}
                            </Text>
                        </View>
                    </TouchableOpacity>

                    {/* Opzioni lingua (visibili solo se showLanguageOptions è true) */}
                    <Animated.View
                        style={{
                            maxHeight: languageExpandAnim.interpolate({
                                inputRange: [0, 1],
                                outputRange: [0, 400], // Altezza massima delle opzioni
                            }),
                            opacity: languageExpandAnim,
                            overflow: 'hidden',
                        }}
                    >
                        <View style={styles.languageContainer}>
                            {renderLanguageOption('italiano', 'Italiano', '🇮🇹')}
                            {renderLanguageOption('inglese', 'English', '🇬🇧')}
                            {renderLanguageOption('francese', 'Français', '🇫🇷')}
                            {renderLanguageOption('spagnolo', 'Español', '🇪🇸')}
                            {renderLanguageOption('tedesco', 'Deutsch', '🇩🇪')}
                        </View>
                    </Animated.View>
                </BlurView>

                {/* Sezione App */}
                <BlurView intensity={themed.glass.blur} tint={themed.blurTint} style={themed.createSection()}>
                    <Text style={[commonStyles.sectionTitle, { color: themed.text.primary }]}>Informazioni</Text>
                    
                    <TouchableOpacity 
                        style={styles.settingItem}
                        onPress={() => setShowTermsModal(true)}
                    >
                        <Text style={[styles.settingLabel, { color: themed.text.primary }]}>Termini e condizioni</Text>
                        <Text style={[styles.settingValue, { color: themed.text.secondary }]}>›</Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                        style={styles.settingItem}
                        onPress={() => setShowPrivacyModal(true)}
                    >
                        <Text style={[styles.settingLabel, { color: themed.text.primary }]}>Privacy policy</Text>
                        <Text style={[styles.settingValue, { color: themed.text.secondary }]}>›</Text>
                    </TouchableOpacity>

                    <View style={styles.settingItem}>
                        <Text style={[styles.settingLabel, { color: themed.text.primary }]}>Versione</Text>
                        <Text style={[styles.settingValue, { color: themed.text.secondary }]}>1.0.0</Text>
                    </View>
                </BlurView>

                {/* Sezione Dati */}
                <BlurView intensity={themed.glass.blur} tint={themed.blurTint} style={themed.createSection()}>
                    <Text style={[commonStyles.sectionTitle, { color: themed.text.primary }]}>Dati</Text>
                    
                    <Animated.View style={{ transform: [{ translateX: deleteShakeAnim }] }}>
                        <TouchableOpacity 
                            style={styles.settingItem} 
                            onPress={handleCancellaDati}
                            onLongPress={animateDeleteButton}
                        >
                            <Text style={[styles.settingLabel, { color: '#ff6b6b' }]}>Cancella tutti i dati</Text>
                        </TouchableOpacity>
                    </Animated.View>
                </BlurView>

                {/* Footer */}
                <BlurView intensity={40} tint={themed.blurTint} style={styles.footer}>
                    <Text style={[styles.footerText, { color: themed.text.primary, ...themed.textShadow.sm }]}>🍕 Pizzeria Scrocchiarella</Text>
                    <Text style={[styles.footerSubtext, { color: themed.text.secondary }]}>Tradizione pugliese dal 1985</Text>
                </BlurView>
            </ScrollView>

            {/* Modale Cambia Tavolo */}
            <Modal
                visible={showCambiaTavoloModal}
                transparent
                animationType="fade"
                onRequestClose={() => setShowCambiaTavoloModal(false)}
            >
                <TouchableOpacity 
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowCambiaTavoloModal(false)}
                >
                    <TouchableOpacity 
                        activeOpacity={1} 
                        onPress={(e) => e.stopPropagation()}
                        style={styles.modalContent}
                    >
                        <BlurView
                            intensity={themed.glass.blur + 20}
                            tint={themed.blurTint}
                            style={[
                                styles.modalInner,
                                {
                                    backgroundColor: themed.glass.background,
                                    borderColor: themed.glass.border,
                                }
                            ]}
                        >
                            {/* Icona */}
                            <View style={styles.modalIcon}>
                                <Text style={styles.modalIconText}>🔄</Text>
                            </View>

                            {/* Titolo */}
                            <Text style={[styles.modalTitle, { color: themed.text.primary }]}>
                                Cambia Tavolo
                            </Text>

                            {/* Descrizione */}
                            <Text style={[styles.modalDescription, { color: themed.text.secondary }]}>
                                Sei attualmente al <Text style={{ color: themed.accent.primary, fontWeight: 'bold' }}>Tavolo {tavoloId}</Text>
                            </Text>
                            <Text style={[styles.modalDescription, { color: themed.text.secondary }]}>
                                Vuoi disconnetterti e scansionare un nuovo QR?
                            </Text>

                            {/* Pulsanti */}
                            <View style={styles.modalButtons}>
                                {/* Annulla */}
                                <TouchableOpacity
                                    style={[styles.modalButton, styles.modalButtonSecondary, { flex: 0.85 }]}
                                    onPress={() => setShowCambiaTavoloModal(false)}
                                    activeOpacity={0.7}
                                >
                                    <View style={styles.buttonContainer}>
                                        <BlurView
                                            intensity={themed.glass.blur}
                                            tint={themed.blurTint}
                                            style={[
                                                StyleSheet.absoluteFill,
                                                { borderRadius: borderRadius.lg }
                                            ]}
                                        />
                                        <View style={[
                                            styles.modalButtonInner,
                                            {
                                                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                                borderColor: themed.glass.border,
                                            }
                                        ]}>
                                            <Text style={[styles.modalButtonText, styles.modalButtonTextSecondary, { color: themed.text.primary }]}>
                                                Annulla
                                            </Text>
                                        </View>
                                    </View>
                                </TouchableOpacity>

                                {/* Conferma */}
                                <TouchableOpacity
                                    style={[styles.modalButton, styles.modalButtonPrimary, { flex: 1.4 }]}
                                    onPress={() => {
                                        setTavoloId(null);
                                        if (isRistoratore) {
                                            logoutRistoratore();
                                        }
                                        setShowCambiaTavoloModal(false);
                                        
                                        // Mostra modale di conferma dopo un breve delay
                                        setTimeout(() => {
                                            setShowSuccessModal(true);
                                        }, 300);
                                    }}
                                    activeOpacity={0.85}
                                >
                                    <View style={styles.buttonContainer}>
                                        <LinearGradient
                                            colors={['#ff6b35', '#ff8c5a'] as const}
                                            start={{ x: 0, y: 0 }}
                                            end={{ x: 1, y: 0 }}
                                            style={[StyleSheet.absoluteFill, { borderRadius: borderRadius.lg }]}
                                        />
                                        <View style={styles.modalButtonContent}>
                                            <Text style={[styles.modalButtonText, styles.modalButtonTextPrimary, { color: '#fff' }]}>
                                                Cambia Tavolo
                                            </Text>
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            </View>
                        </BlurView>
                    </TouchableOpacity>
                </TouchableOpacity>
            </Modal>

            {/* Modale Successo - Tavolo Disconnesso */}
            <Modal
                visible={showSuccessModal}
                transparent
                animationType="fade"
                onRequestClose={() => setShowSuccessModal(false)}
            >
                <TouchableOpacity 
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowSuccessModal(false)}
                >
                    <TouchableOpacity 
                        activeOpacity={1} 
                        onPress={(e) => e.stopPropagation()}
                        style={styles.modalContent}
                    >
                        <BlurView
                            intensity={themed.glass.blur + 20}
                            tint={themed.blurTint}
                            style={[
                                styles.modalInner,
                                {
                                    backgroundColor: themed.glass.background,
                                    borderColor: themed.glass.border,
                                }
                            ]}
                        >
                            {/* Icona Successo */}
                            <View style={[styles.modalIcon, { backgroundColor: 'rgba(39, 174, 96, 0.15)' }]}>
                                <Text style={styles.modalIconText}>✅</Text>
                            </View>

                            {/* Titolo */}
                            <Text style={[styles.modalTitle, { color: themed.text.primary }]}>
                                Tavolo Disconnesso
                            </Text>

                            {/* Descrizione */}
                            <Text style={[styles.modalDescription, { color: themed.text.secondary }]}>
                                Torna alla Home per scansionare un nuovo QR
                            </Text>

                            {/* Pulsante OK */}
                            <View style={styles.modalButtons}>
                                <TouchableOpacity
                                    style={[styles.modalButton, { flex: 1 }]}
                                    onPress={() => setShowSuccessModal(false)}
                                    activeOpacity={0.85}
                                >
                                    <View style={styles.buttonContainer}>
                                        <LinearGradient
                                            colors={['#27ae60', '#2ecc71'] as const}
                                            start={{ x: 0, y: 0 }}
                                            end={{ x: 1, y: 0 }}
                                            style={[StyleSheet.absoluteFill, { borderRadius: borderRadius.lg }]}
                                        />
                                        <View style={styles.modalButtonContent}>
                                            <Text style={[styles.modalButtonText, styles.modalButtonTextPrimary, { color: '#fff' }]}>
                                                OK
                                            </Text>
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            </View>
                        </BlurView>
                    </TouchableOpacity>
                </TouchableOpacity>
            </Modal>

            {/* Modale Termini e Condizioni */}
            <Modal
                visible={showTermsModal}
                transparent
                animationType="slide"
                onRequestClose={() => setShowTermsModal(false)}
            >
                <View style={styles.termsModalOverlay}>
                    <View style={styles.termsModalContainer}>
                        <BlurView
                            intensity={themed.glass.blur + 30}
                            tint={themed.blurTint}
                            style={[
                                styles.termsModalContent,
                                {
                                    backgroundColor: themed.glass.background,
                                    borderColor: themed.glass.border,
                                }
                            ]}
                        >
                            {/* Header */}
                            <View style={styles.termsHeader}>
                                <Text style={[styles.termsTitle, { color: themed.text.primary, ...themed.textShadow.md }]}>
                                    📋 Termini e Condizioni
                                </Text>
                                <TouchableOpacity
                                    onPress={() => setShowTermsModal(false)}
                                    style={styles.termsCloseButton}
                                >
                                    <Text style={styles.termsCloseText}>✕</Text>
                                </TouchableOpacity>
                            </View>

                            {/* Content */}
                            <ScrollView 
                                style={styles.termsScrollView}
                                showsVerticalScrollIndicator={true}
                            >
                                <View style={styles.termsSection}>
                                    <Text style={[styles.termsSubtitle, { color: themed.accent.primary }]}>
                                        1. Introduzione
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        Benvenuto presso Pizzeria Scrocchiarella. Utilizzando la nostra applicazione mobile, accetti i seguenti termini e condizioni. Ti invitiamo a leggerli attentamente prima di procedere.
                                    </Text>
                                </View>

                                <View style={styles.termsSection}>
                                    <Text style={[styles.termsSubtitle, { color: themed.accent.primary }]}>
                                        2. Servizi Offerti
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        La nostra applicazione permette di:
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        • Consultare il menu e le offerte speciali{'\n'}
                                        • Effettuare ordini al tavolo tramite QR code{'\n'}
                                        • Personalizzare le pizze secondo le tue preferenze{'\n'}
                                        • Salvare i tuoi piatti preferiti{'\n'}
                                        • Monitorare lo stato degli ordini in tempo reale
                                    </Text>
                                </View>

                                <View style={styles.termsSection}>
                                    <Text style={[styles.termsSubtitle, { color: themed.accent.primary }]}>
                                        3. Ordini e Pagamenti
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        Gli ordini effettuati tramite l'app sono vincolanti. Il pagamento avverrà al termine del pasto presso il ristorante. Ci riserviamo il diritto di rifiutare ordini in caso di indisponibilità degli ingredienti o per altri motivi legittimi.
                                    </Text>
                                </View>

                                <View style={styles.termsSection}>
                                    <Text style={[styles.termsSubtitle, { color: themed.accent.primary }]}>
                                        4. Modifiche e Cancellazioni
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        È possibile modificare o cancellare un ordine entro 2 minuti dall'invio. Dopo tale periodo, l'ordine sarà già in preparazione e non potrà essere modificato. Per cancellazioni successive, contatta direttamente il personale.
                                    </Text>
                                </View>

                                <View style={styles.termsSection}>
                                    <Text style={[styles.termsSubtitle, { color: themed.accent.primary }]}>
                                        5. Privacy e Dati Personali
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        I tuoi dati vengono trattati nel rispetto del GDPR (Regolamento UE 2016/679). Raccogliamo solo i dati necessari per fornire il servizio. Non condividiamo le tue informazioni con terze parti senza il tuo consenso. Per maggiori dettagli, consulta la nostra Privacy Policy.
                                    </Text>
                                </View>

                                <View style={styles.termsSection}>
                                    <Text style={[styles.termsSubtitle, { color: themed.accent.primary }]}>
                                        6. Responsabilità
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        Ci impegniamo a fornire un servizio di qualità, ma non possiamo garantire l'assenza di errori tecnici o interruzioni del servizio. In caso di problemi con il tuo ordine, contatta immediatamente il personale.
                                    </Text>
                                </View>

                                <View style={styles.termsSection}>
                                    <Text style={[styles.termsSubtitle, { color: themed.accent.primary }]}>
                                        7. Allergie e Intolleranze
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        Se hai allergie o intolleranze alimentari, comunicalo sempre al personale prima di ordinare. Le informazioni sugli allergeni sono disponibili nel menu, ma è tua responsabilità verificare la presenza di ingredienti che potrebbero causarti problemi.
                                    </Text>
                                </View>

                                <View style={styles.termsSection}>
                                    <Text style={[styles.termsSubtitle, { color: themed.accent.primary }]}>
                                        8. Proprietà Intellettuale
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        Tutti i contenuti dell'app (testi, immagini, loghi, ricette) sono di proprietà di Pizzeria Scrocchiarella e sono protetti dalle leggi sul diritto d'autore. È vietata la riproduzione non autorizzata.
                                    </Text>
                                </View>

                                <View style={styles.termsSection}>
                                    <Text style={[styles.termsSubtitle, { color: themed.accent.primary }]}>
                                        9. Modifiche ai Termini
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        Ci riserviamo il diritto di modificare questi termini in qualsiasi momento. Le modifiche entreranno in vigore immediatamente dopo la pubblicazione nell'app. Ti consigliamo di consultare periodicamente questa sezione.
                                    </Text>
                                </View>

                                <View style={styles.termsSection}>
                                    <Text style={[styles.termsSubtitle, { color: themed.accent.primary }]}>
                                        10. Contatti
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        Per domande o chiarimenti sui termini e condizioni, puoi contattarci:
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        📍 Via Roma 123, Bari{'\n'}
                                        📞 +39 080 123 4567{'\n'}
                                        📧 info@scrocchiarella.it
                                    </Text>
                                </View>

                                <View style={[styles.termsSection, { marginBottom: 40 }]}>
                                    <Text style={[styles.termsFooter, { color: themed.text.tertiary }]}>
                                        Ultimo aggiornamento: Ottobre 2025{'\n'}
                                        Pizzeria Scrocchiarella - P.IVA 12345678901
                                    </Text>
                                </View>
                            </ScrollView>

                            {/* Footer Button */}
                            <View style={styles.termsFooterButton}>
                                <TouchableOpacity
                                    style={styles.termsAcceptButton}
                                    onPress={() => setShowTermsModal(false)}
                                    activeOpacity={0.85}
                                >
                                    <LinearGradient
                                        colors={['#ff6b35', '#ff8c5a'] as const}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 0 }}
                                        style={styles.termsAcceptGradient}
                                    >
                                        <Text style={styles.termsAcceptText}>Ho Capito</Text>
                                    </LinearGradient>
                                </TouchableOpacity>
                            </View>
                        </BlurView>
                    </View>
                </View>
            </Modal>

            {/* Modale Privacy Policy */}
            <Modal
                visible={showPrivacyModal}
                transparent
                animationType="slide"
                onRequestClose={() => setShowPrivacyModal(false)}
            >
                <View style={styles.termsModalOverlay}>
                    <View style={styles.termsModalContainer}>
                        <BlurView
                            intensity={themed.glass.blur + 30}
                            tint={themed.blurTint}
                            style={[
                                styles.termsModalContent,
                                {
                                    backgroundColor: themed.glass.background,
                                    borderColor: themed.glass.border,
                                }
                            ]}
                        >
                            {/* Header */}
                            <View style={styles.termsHeader}>
                                <Text style={[styles.termsTitle, { color: themed.text.primary, ...themed.textShadow.md }]}>
                                    🔒 Privacy Policy
                                </Text>
                                <TouchableOpacity
                                    onPress={() => setShowPrivacyModal(false)}
                                    style={styles.termsCloseButton}
                                >
                                    <Text style={styles.termsCloseText}>✕</Text>
                                </TouchableOpacity>
                            </View>

                            {/* Content */}
                            <ScrollView 
                                style={styles.termsScrollView}
                                showsVerticalScrollIndicator={true}
                            >
                                <View style={styles.termsSection}>
                                    <Text style={[styles.termsSubtitle, { color: themed.accent.primary }]}>
                                        1. Titolare del Trattamento
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        Il Titolare del trattamento dei dati personali è Pizzeria Scrocchiarella, con sede legale in Via Roma 123, Bari (BA), P.IVA 12345678901.
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        Per esercitare i tuoi diritti o per qualsiasi domanda sulla privacy, puoi contattarci all'indirizzo privacy@scrocchiarella.it
                                    </Text>
                                </View>

                                <View style={styles.termsSection}>
                                    <Text style={[styles.termsSubtitle, { color: themed.accent.primary }]}>
                                        2. Dati Raccolti
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        Durante l'utilizzo dell'app, raccogliamo i seguenti dati:
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        • <Text style={{ fontWeight: 'bold' }}>Numero Tavolo:</Text> Scansionato tramite QR code per identificare la tua posizione nel ristorante{'\n'}
                                        • <Text style={{ fontWeight: 'bold' }}>Ordini:</Text> Prodotti selezionati, personalizzazioni, quantità e prezzi{'\n'}
                                        • <Text style={{ fontWeight: 'bold' }}>Preferenze:</Text> Prodotti salvati nei preferiti{'\n'}
                                        • <Text style={{ fontWeight: 'bold' }}>Impostazioni App:</Text> Tema, lingua, notifiche{'\n'}
                                        • <Text style={{ fontWeight: 'bold' }}>Dati Tecnici:</Text> Tipo di dispositivo, sistema operativo, versione app
                                    </Text>
                                </View>

                                <View style={styles.termsSection}>
                                    <Text style={[styles.termsSubtitle, { color: themed.accent.primary }]}>
                                        3. Finalità del Trattamento
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        I tuoi dati vengono utilizzati esclusivamente per:
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        • Gestire gli ordini al tavolo e comunicarli alla cucina{'\n'}
                                        • Personalizzare la tua esperienza nell'app{'\n'}
                                        • Salvare le tue preferenze (prodotti preferiti, tema, lingua){'\n'}
                                        • Migliorare la qualità del servizio e dell'app{'\n'}
                                        • Rispettare obblighi di legge (es. scontrini fiscali)
                                    </Text>
                                </View>

                                <View style={styles.termsSection}>
                                    <Text style={[styles.termsSubtitle, { color: themed.accent.primary }]}>
                                        4. Base Giuridica
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        Il trattamento dei tuoi dati è basato su:
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        • <Text style={{ fontWeight: 'bold' }}>Esecuzione del contratto:</Text> Per fornirti il servizio di ordinazione al tavolo{'\n'}
                                        • <Text style={{ fontWeight: 'bold' }}>Consenso:</Text> Per salvare le tue preferenze e impostazioni{'\n'}
                                        • <Text style={{ fontWeight: 'bold' }}>Obblighi di legge:</Text> Per la conservazione dei dati fiscali
                                    </Text>
                                </View>

                                <View style={styles.termsSection}>
                                    <Text style={[styles.termsSubtitle, { color: themed.accent.primary }]}>
                                        5. Conservazione dei Dati
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        I dati vengono conservati localmente sul tuo dispositivo e non vengono inviati a server esterni, ad eccezione degli ordini che vengono trasmessi al sistema di cucina del ristorante.
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        Puoi cancellare tutti i tuoi dati in qualsiasi momento dalla sezione "Dati" nelle Impostazioni.
                                    </Text>
                                </View>

                                <View style={styles.termsSection}>
                                    <Text style={[styles.termsSubtitle, { color: themed.accent.primary }]}>
                                        6. Condivisione dei Dati
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        I tuoi dati NON vengono condivisi con terze parti, venduti o utilizzati per scopi di marketing. Gli ordini sono visibili solo al personale del ristorante per la preparazione.
                                    </Text>
                                </View>

                                <View style={styles.termsSection}>
                                    <Text style={[styles.termsSubtitle, { color: themed.accent.primary }]}>
                                        7. I Tuoi Diritti (GDPR)
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        In conformità al GDPR (Regolamento UE 2016/679), hai diritto a:
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        • <Text style={{ fontWeight: 'bold' }}>Accesso:</Text> Sapere quali dati abbiamo su di te{'\n'}
                                        • <Text style={{ fontWeight: 'bold' }}>Rettifica:</Text> Correggere dati inesatti{'\n'}
                                        • <Text style={{ fontWeight: 'bold' }}>Cancellazione:</Text> Eliminare i tuoi dati ("diritto all'oblio"){'\n'}
                                        • <Text style={{ fontWeight: 'bold' }}>Limitazione:</Text> Limitare il trattamento dei tuoi dati{'\n'}
                                        • <Text style={{ fontWeight: 'bold' }}>Portabilità:</Text> Ricevere i tuoi dati in formato strutturato{'\n'}
                                        • <Text style={{ fontWeight: 'bold' }}>Opposizione:</Text> Opporti al trattamento dei tuoi dati{'\n'}
                                        • <Text style={{ fontWeight: 'bold' }}>Reclamo:</Text> Presentare reclamo all'Autorità Garante
                                    </Text>
                                </View>

                                <View style={styles.termsSection}>
                                    <Text style={[styles.termsSubtitle, { color: themed.accent.primary }]}>
                                        8. Cookie e Tecnologie di Tracciamento
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        L'app utilizza tecnologie di archiviazione locale (AsyncStorage) per salvare le tue preferenze e gli ordini. NON utilizziamo cookie di terze parti o strumenti di tracciamento per scopi pubblicitari.
                                    </Text>
                                </View>

                                <View style={styles.termsSection}>
                                    <Text style={[styles.termsSubtitle, { color: themed.accent.primary }]}>
                                        9. Sicurezza
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        Adottiamo misure tecniche e organizzative per proteggere i tuoi dati da accessi non autorizzati, perdita o alterazione. I dati sono criptati e accessibili solo dal tuo dispositivo.
                                    </Text>
                                </View>

                                <View style={styles.termsSection}>
                                    <Text style={[styles.termsSubtitle, { color: themed.accent.primary }]}>
                                        10. Minori
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        L'app può essere utilizzata da minori di 14 anni solo sotto la supervisione di un genitore o tutore legale. Non raccogliamo consapevolmente dati di minori senza consenso parentale.
                                    </Text>
                                </View>

                                <View style={styles.termsSection}>
                                    <Text style={[styles.termsSubtitle, { color: themed.accent.primary }]}>
                                        11. Modifiche alla Privacy Policy
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        Ci riserviamo il diritto di aggiornare questa Privacy Policy. Le modifiche saranno pubblicate nell'app e, se significative, ti informeremo tramite notifica.
                                    </Text>
                                </View>

                                <View style={styles.termsSection}>
                                    <Text style={[styles.termsSubtitle, { color: themed.accent.primary }]}>
                                        12. Contatti per la Privacy
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        Per esercitare i tuoi diritti o per qualsiasi domanda sulla privacy:
                                    </Text>
                                    <Text style={[styles.termsText, { color: themed.text.secondary }]}>
                                        📧 Email: privacy@scrocchiarella.it{'\n'}
                                        📞 Telefono: +39 080 123 4567{'\n'}
                                        📍 Indirizzo: Via Roma 123, 70121 Bari (BA)
                                    </Text>
                                </View>

                                <View style={[styles.termsSection, { marginBottom: 40 }]}>
                                    <Text style={[styles.termsFooter, { color: themed.text.tertiary }]}>
                                        Ultimo aggiornamento: Ottobre 2025{'\n'}
                                        Pizzeria Scrocchiarella - P.IVA 12345678901{'\n'}
                                        Privacy Policy conforme al GDPR (Reg. UE 2016/679)
                                    </Text>
                                </View>
                            </ScrollView>

                            {/* Footer Button */}
                            <View style={styles.termsFooterButton}>
                                <TouchableOpacity
                                    style={styles.termsAcceptButton}
                                    onPress={() => setShowPrivacyModal(false)}
                                    activeOpacity={0.85}
                                >
                                    <LinearGradient
                                        colors={['#3498db', '#5dade2'] as const}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 0 }}
                                        style={styles.termsAcceptGradient}
                                    >
                                        <Text style={styles.termsAcceptText}>Ho Capito</Text>
                                    </LinearGradient>
                                </TouchableOpacity>
                            </View>
                        </BlurView>
                    </View>
                </View>
            </Modal>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    // Opzioni Lingua (dentro Preferenze)
    languageContainer: {
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        gap: spacing.sm,
        backgroundColor: 'rgba(0, 0, 0, 0.03)',
    },
    languageOption: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: spacing.md,
        borderRadius: borderRadius.sm,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    languageOptionActive: {
        backgroundColor: 'rgba(255, 215, 0, 0.25)',
        borderColor: 'rgba(255, 215, 0, 0.5)',
    },
    languageOptionContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },
    languageFlag: {
        fontSize: fontSize.xxl,
    },
    languageLabel: {
        fontSize: fontSize.md,
        fontFamily: 'System',
        fontWeight: fontWeight.semibold,
    },
    languageLabelActive: {
        fontWeight: fontWeight.bold,
    },
    // Opzioni Tema (dentro Preferenze)
    themeContainer: {
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        gap: spacing.sm,
        backgroundColor: 'rgba(0, 0, 0, 0.03)',
    },
    themeOption: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: spacing.md,
        borderRadius: borderRadius.sm,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    themeOptionActive: {
        backgroundColor: 'rgba(255, 215, 0, 0.25)',
        borderColor: 'rgba(255, 215, 0, 0.5)',
    },
    themeOptionContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },
    themeIcon: {
        fontSize: fontSize.xxl,
    },
    themeLabel: {
        fontSize: fontSize.md,
        fontFamily: 'System',
        fontWeight: fontWeight.semibold,
    },
    themeLabelActive: {
        fontWeight: fontWeight.bold,
    },
    checkmark: {
        width: 24,
        height: 24,
        borderRadius: borderRadius.md,
        backgroundColor: '#ffd700',
        alignItems: 'center',
        justifyContent: 'center',
    },
    checkmarkText: {
        color: '#fff',
        fontSize: fontSize.sm,
        fontWeight: fontWeight.bold,
    },
    
    // Settings Items
    settingItem: {
        ...commonStyles.listItem,
    },
    settingLabel: {
        fontSize: fontSize.md,
        fontFamily: 'System',
    },
    settingValue: {
        fontSize: fontSize.md,
        fontFamily: 'System',
    },
    
    // Footer
    footer: {
        alignItems: 'center',
        marginTop: spacing.xxxl,
        marginBottom: spacing.xxxl,
        marginHorizontal: 4,
        padding: spacing.xl,
        borderRadius: borderRadius.lg,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.3)',
        overflow: 'hidden',
    },
    footerText: {
        fontSize: fontSize.lg,
        fontWeight: fontWeight.bold,
        fontFamily: 'System',
        marginBottom: 4,
    },
    footerSubtext: {
        fontSize: fontSize.sm,
        fontFamily: 'System',
    },
    
    // Modale Cambia Tavolo
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.xl,
    },
    modalContent: {
        width: '100%',
        maxWidth: 400,
    },
    modalInner: {
        borderRadius: borderRadius.xl,
        padding: spacing.xxl,
        borderWidth: 2,
        alignItems: 'center',
        overflow: 'hidden',
        shadowColor: '#ff6b35',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 15,
    },
    modalIcon: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(255, 107, 53, 0.15)',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.lg,
        borderWidth: 2,
        borderColor: 'rgba(255, 107, 53, 0.3)',
    },
    modalIconText: {
        fontSize: 40,
    },
    modalTitle: {
        fontSize: fontSize.xxl,
        fontWeight: fontWeight.bold,
        fontFamily: 'System',
        marginBottom: spacing.md,
        textAlign: 'center',
    },
    modalDescription: {
        fontSize: fontSize.md,
        fontFamily: 'System',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: spacing.xs,
    },
    modalButtons: {
        flexDirection: 'row',
        gap: spacing.md,
        marginTop: spacing.xl,
        width: '100%',
    },
    modalButton: {
        flex: 1,
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
    },
    modalButtonSecondary: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 4,
    },
    modalButtonPrimary: {
        shadowColor: '#ff6b35',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4,
        shadowRadius: 10,
        elevation: 8,
    },
    buttonContainer: {
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
        position: 'relative',
    },
    modalButtonInner: {
        paddingVertical: spacing.lg,
        paddingHorizontal: spacing.xl,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: borderRadius.lg,
        borderWidth: 1.5,
    },
    modalButtonContent: {
        paddingVertical: spacing.lg,
        paddingHorizontal: spacing.xl,
        alignItems: 'center',
        justifyContent: 'center',
    },
    modalButtonText: {
        fontSize: fontSize.md,
        fontWeight: fontWeight.bold,
        fontFamily: 'System',
        letterSpacing: 0.5,
    },
    modalButtonTextSecondary: {
        fontWeight: '500',
    },
    modalButtonTextPrimary: {
        fontWeight: '700',
        letterSpacing: 0.6,
    },
    
    // Modale Termini e Condizioni
    termsModalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        justifyContent: 'flex-end',
    },
    termsModalContainer: {
        height: '90%',
        width: '100%',
    },
    termsModalContent: {
        flex: 1,
        borderTopLeftRadius: borderRadius.xxxl,
        borderTopRightRadius: borderRadius.xxxl,
        borderWidth: 2,
        overflow: 'hidden',
        shadowColor: '#ff6b35',
        shadowOffset: { width: 0, height: -10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 20,
    },
    termsHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.xl,
        paddingTop: spacing.xl,
        paddingBottom: spacing.lg,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.2)',
    },
    termsTitle: {
        fontSize: fontSize.xxl,
        fontWeight: fontWeight.bold,
        fontFamily: 'System',
    },
    termsCloseButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255, 59, 48, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 59, 48, 0.4)',
    },
    termsCloseText: {
        fontSize: fontSize.xl,
        color: '#ff3b30',
        fontWeight: fontWeight.bold,
    },
    termsScrollView: {
        flex: 1,
        paddingHorizontal: spacing.xl,
        paddingTop: spacing.lg,
    },
    termsSection: {
        marginBottom: spacing.xl,
    },
    termsSubtitle: {
        fontSize: fontSize.lg,
        fontWeight: fontWeight.bold,
        fontFamily: 'System',
        marginBottom: spacing.md,
    },
    termsText: {
        fontSize: fontSize.md,
        fontFamily: 'System',
        lineHeight: 24,
        marginBottom: spacing.sm,
    },
    termsFooter: {
        fontSize: fontSize.sm,
        fontFamily: 'System',
        textAlign: 'center',
        fontStyle: 'italic',
        lineHeight: 20,
    },
    termsFooterButton: {
        paddingHorizontal: spacing.xl,
        paddingVertical: spacing.lg,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.2)',
    },
    termsAcceptButton: {
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
        shadowColor: '#ff6b35',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4,
        shadowRadius: 10,
        elevation: 8,
    },
    termsAcceptGradient: {
        paddingVertical: spacing.lg,
        alignItems: 'center',
        justifyContent: 'center',
    },
    termsAcceptText: {
        fontSize: fontSize.lg,
        fontWeight: fontWeight.bold,
        fontFamily: 'System',
        color: '#fff',
        letterSpacing: 0.6,
    },
});

