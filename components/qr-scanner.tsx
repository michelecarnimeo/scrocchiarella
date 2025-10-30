import { CameraView, useCameraPermissions } from 'expo-camera';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Easing, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { borderRadius, fontSize, fontWeight, spacing } from '../constants/styles';
import { useThemedStyles } from './theme-context';

interface QRScannerProps {
  visible: boolean;
  onClose: () => void;
  onScan: (tavoloId: string) => void;
}

export const QRScanner: React.FC<QRScannerProps> = ({ visible, onClose, onScan }) => {
  const themed = useThemedStyles();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [tavoloNumero, setTavoloNumero] = useState<string>('');

  // ==========================================
  // ANIMAZIONI
  // ==========================================
  
  // 1. Pulse animazione per i corner del scan box
  const cornerPulseAnim = useRef(new Animated.Value(1)).current;
  
  // 2. Scanning line che scorre dall'alto verso il basso
  const scanLineAnim = useRef(new Animated.Value(0)).current;
  
  // 3. Fade in per overlay e istruzioni
  const overlayFadeAnim = useRef(new Animated.Value(0)).current;
  
  // 4. Success animation quando scansione completa
  const successScaleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let fadeAnimation: Animated.CompositeAnimation | null = null;
    let pulseAnimation: Animated.CompositeAnimation | null = null;
    let scanLineAnimation: Animated.CompositeAnimation | null = null;

    if (visible) {
      // Reset animations
      cornerPulseAnim.setValue(1);
      scanLineAnim.setValue(0);
      overlayFadeAnim.setValue(0);
      successScaleAnim.setValue(0);

      // Start animations
      // Fade in overlay
      fadeAnimation = Animated.timing(overlayFadeAnim, {
        toValue: 1,
        duration: 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      });
      fadeAnimation.start();

      // Pulse corners continuamente
      pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(cornerPulseAnim, {
            toValue: 1.2,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(cornerPulseAnim, {
            toValue: 1,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      );
      pulseAnimation.start();

      // Scanning line loop
      scanLineAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(scanLineAnim, {
            toValue: 1,
            duration: 2000,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
          Animated.timing(scanLineAnim, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      );
      scanLineAnimation.start();
    }

    return () => {
      if (fadeAnimation) fadeAnimation.stop();
      if (pulseAnimation) pulseAnimation.stop();
      if (scanLineAnimation) scanLineAnimation.stop();
    };
  }, [visible]);

  useEffect(() => {
    let successAnimation: Animated.CompositeAnimation | null = null;
    if (scanned) {
      // Success animation
      successAnimation = Animated.spring(successScaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 40,
        useNativeDriver: true,
      });
      successAnimation.start();
    }

    return () => {
      if (successAnimation) successAnimation.stop();
    };
  }, [scanned]);

  if (!permission) {
    return null;
  }

  if (!permission.granted) {
    return (
      <Modal visible={visible} animationType="slide">
        <View style={[styles.container, { backgroundColor: themed.isDark ? '#1a1a1a' : '#fff' }]}>
          <Text style={[styles.message, { color: themed.text.primary }]}>
            📷 Permesso fotocamera necessario
          </Text>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: themed.accent.primary }]}
            onPress={requestPermission}
          >
            <Text style={styles.buttonText}>Consenti accesso</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
            <Text style={[styles.cancelButtonText, { color: themed.text.secondary }]}>Annulla</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    );
  }

  const handleBarCodeScanned = ({ data }: { data: string }) => {
    if (scanned) return;

    setScanned(true);

    // Formato QR: "SCROCCHIARELLA_TAVOLO_5"
    const match = data.match(/SCROCCHIARELLA_TAVOLO_(\d+)/);

    if (match) {
      const numero = match[1];
      setTavoloNumero(numero);
      onScan(numero);
      onClose();
      
      // Mostra modale di successo dopo un breve delay
      setTimeout(() => {
        setShowSuccessModal(true);
      }, 300);
    } else {
      Alert.alert('❌ QR Code non valido', 'Inquadra il QR code del tavolo Scrocchiarella', [
        {
          text: 'Riprova',
          onPress: () => setScanned(false),
          style: 'default',
        },
      ]);
    }
  };

  return (
    <Modal visible={visible} animationType="slide">
      <View style={styles.cameraContainer}>
        <CameraView
          style={styles.camera}
          facing="back"
          onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
          barcodeScannerSettings={{
            barcodeTypes: ['qr'],
          }}
        >
          {/* Overlay con quadrato centrale */}
          <Animated.View style={[styles.overlay, { opacity: overlayFadeAnim }]}>
            <View style={styles.topOverlay} />
            <View style={styles.middleRow}>
              <View style={styles.sideOverlay} />
              <View style={styles.scanBox}>
                {/* Corner animati con pulse */}
                <Animated.View 
                  style={[
                    styles.corner, 
                    styles.topLeft,
                    { transform: [{ scale: cornerPulseAnim }] }
                  ]} 
                />
                <Animated.View 
                  style={[
                    styles.corner, 
                    styles.topRight,
                    { transform: [{ scale: cornerPulseAnim }] }
                  ]} 
                />
                <Animated.View 
                  style={[
                    styles.corner, 
                    styles.bottomLeft,
                    { transform: [{ scale: cornerPulseAnim }] }
                  ]} 
                />
                <Animated.View 
                  style={[
                    styles.corner, 
                    styles.bottomRight,
                    { transform: [{ scale: cornerPulseAnim }] }
                  ]} 
                />
                
                {/* Scanning line */}
                <Animated.View
                  style={[
                    styles.scanLine,
                    {
                      transform: [
                        {
                          translateY: scanLineAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0, 250], // Altezza del scanBox
                          }),
                        },
                      ],
                    },
                  ]}
                />
                
                {/* Success checkmark quando scansionato */}
                {scanned && (
                  <Animated.View
                    style={[
                      styles.successOverlay,
                      {
                        transform: [{ scale: successScaleAnim }],
                        opacity: successScaleAnim,
                      },
                    ]}
                  >
                    <Text style={styles.successIcon}>✓</Text>
                  </Animated.View>
                )}
              </View>
              <View style={styles.sideOverlay} />
            </View>
            <Animated.View 
              style={[
                styles.bottomOverlay,
                { 
                  opacity: overlayFadeAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, 1],
                  }) 
                }
              ]}
            >
              <Text style={styles.instructionText}>
                {scanned ? '✅ Scansione completata!' : '📱 Inquadra il QR code del tavolo'}
              </Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => {
                  setScanned(false);
                  onClose();
                }}
              >
                <Text style={styles.closeButtonText}>✕ Chiudi</Text>
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>
        </CameraView>
      </View>

      {/* Modale Successo - Tavolo Identificato */}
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
                Tavolo Identificato!
              </Text>

              {/* Descrizione */}
              <Text style={[styles.modalDescription, { color: themed.text.secondary }]}>
                Benvenuto al <Text style={{ color: themed.accent.primary, fontWeight: 'bold' }}>Tavolo {tavoloNumero}</Text>
              </Text>
              <Text style={[styles.modalDescription, { color: themed.text.secondary }]}>
                Esplora il menu e inizia a ordinare 🍕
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
                        Inizia a Ordinare
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              </View>
            </BlurView>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  message: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 30,
    fontFamily: 'System',
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 12,
    marginBottom: 15,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    fontFamily: 'System',
  },
  cancelButton: {
    paddingVertical: 10,
  },
  cancelButtonText: {
    fontSize: 15,
    fontFamily: 'System',
  },
  cameraContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
  },
  topOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  middleRow: {
    flexDirection: 'row',
    height: 250,
  },
  sideOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  scanBox: {
    width: 250,
    height: 250,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: '#ff6b35',
    shadowColor: '#ff6b35',
    shadowOpacity: 0.8,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  successOverlay: {
    position: 'absolute',
    width: 250,
    height: 250,
    backgroundColor: 'rgba(46, 213, 115, 0.9)',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successIcon: {
    fontSize: 100,
    color: '#fff',
    fontWeight: 'bold',
    fontFamily: 'System',
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: '#ff6b35',
    borderWidth: 4,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderBottomWidth: 0,
    borderRightWidth: 0,
  },
  topRight: {
    top: 0,
    right: 0,
    borderBottomWidth: 0,
    borderLeftWidth: 0,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderTopWidth: 0,
    borderRightWidth: 0,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderTopWidth: 0,
    borderLeftWidth: 0,
  },
  bottomOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 30,
  },
  instructionText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    fontFamily: 'System',
  },
  closeButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'System',
  },
  // Stili Modale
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
    padding: spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
  },
  modalIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  modalIconText: {
    fontSize: 48,
  },
  modalTitle: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  modalDescription: {
    fontSize: fontSize.md,
    textAlign: 'center',
    marginBottom: spacing.sm,
    lineHeight: 22,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
    width: '100%',
  },
  modalButton: {
    borderRadius: borderRadius.lg,
  },
  buttonContainer: {
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    position: 'relative',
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
  modalButtonTextPrimary: {
    fontWeight: '700',
    letterSpacing: 0.6,
  },
});

