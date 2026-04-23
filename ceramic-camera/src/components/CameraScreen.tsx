import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  LayoutChangeEvent,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { CameraView, CameraType } from 'expo-camera';
import { Colors } from '../constants/colors';
import { EnvironmentLayer } from './EnvironmentLayer';
import { AccessoryLayer } from './AccessoryLayer';
import { PhraseOverlay } from './PhraseOverlay';
import { SettingsSheet } from './SettingsSheet';
import { useCameraPermission } from '../hooks/useCameraPermission';
import { useDetection } from '../hooks/useDetection';
import { loadCameraSettings, saveCameraSettings } from '../storage/cameraStorage';
import type { CameraSettings } from '../types';
import { DEFAULT_PHRASES } from '../constants/phrases';
import { DEFAULT_ACCESSORIES } from '../constants/accessories';

type SheetTab = 'environment' | 'accessories' | 'phrases' | 'settings';

export function CameraScreen() {
  const cameraRef = useRef<CameraView>(null);
  const [settings, setSettings] = useState<CameraSettings>({
    apiKey: '',
    detectionIntervalMs: 3500,
    environmentId: 'none',
    accessories: DEFAULT_ACCESSORIES,
    phrases: DEFAULT_PHRASES,
  });
  const [loaded, setLoaded] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);
  const [sheetTab, setSheetTab] = useState<SheetTab>('environment');
  const [cameraSize, setCameraSize] = useState({ width: 0, height: 0 });

  const { status: permStatus, requestPermission } = useCameraPermission();
  const detectionState = useDetection(
    cameraRef as React.RefObject<CameraView | null>,
    settings,
    loaded && permStatus === 'granted'
  );

  useEffect(() => {
    loadCameraSettings().then(s => {
      setSettings(s);
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (!loaded) return;
    saveCameraSettings(settings);
  }, [settings, loaded]);

  function updateSettings(updates: Partial<CameraSettings>) {
    setSettings(prev => ({ ...prev, ...updates }));
  }

  function openSheet(tab: SheetTab) {
    setSheetTab(tab);
    setSheetVisible(true);
  }

  function onCameraLayout(e: LayoutChangeEvent) {
    const { width, height } = e.nativeEvent.layout;
    setCameraSize({ width, height });
  }

  if (!loaded) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (permStatus === 'denied') {
    return (
      <View style={styles.center}>
        <Text style={styles.permEmoji}>📷</Text>
        <Text style={styles.permTitle}>Camera access needed</Text>
        <Text style={styles.permHint}>
          Please enable camera access in your device Settings to use Ceramic Cam.
        </Text>
      </View>
    );
  }

  if (permStatus === 'undetermined') {
    return (
      <View style={styles.center}>
        <Text style={styles.permEmoji}>📷</Text>
        <Text style={styles.permTitle}>Ceramic Cam</Text>
        <Text style={styles.permHint}>
          Point your camera at a ceramic figure and receive some encouragement!
        </Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission} activeOpacity={0.8}>
          <Text style={styles.permBtnText}>Allow Camera Access</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />

      {/* Environment gradient behind camera */}
      <EnvironmentLayer themeId={settings.environmentId} />

      {/* Camera view */}
      <View style={styles.cameraWrapper} onLayout={onCameraLayout}>
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFillObject}
          facing={'back' as CameraType}
        />

        {/* Accessory overlays */}
        <AccessoryLayer
          accessories={settings.accessories}
          containerWidth={cameraSize.width}
          containerHeight={cameraSize.height}
        />

        {/* Encouraging phrase */}
        <PhraseOverlay phrase={detectionState.phrase} status={detectionState.status} />
      </View>

      {/* Header */}
      <SafeAreaView style={styles.header} pointerEvents="box-none">
        <View style={styles.headerRow}>
          <View style={styles.headerTitle}>
            <Text style={styles.headerEmoji}>🪆</Text>
            <Text style={styles.headerText}>Ceramic Cam</Text>
          </View>
          <TouchableOpacity
            style={styles.gearBtn}
            onPress={() => openSheet('settings')}
            activeOpacity={0.75}
          >
            <Text style={styles.gearIcon}>⚙️</Text>
          </TouchableOpacity>
        </View>

        {/* Status badge */}
        {detectionState.status === 'no-key' && (
          <TouchableOpacity
            style={styles.noKeyBadge}
            onPress={() => openSheet('settings')}
            activeOpacity={0.8}
          >
            <Text style={styles.noKeyText}>⚠️ Tap to add your API key</Text>
          </TouchableOpacity>
        )}
        {detectionState.status === 'error' && (
          <View style={styles.errorBadge}>
            <Text style={styles.errorText}>⚠️ {detectionState.errorMessage}</Text>
          </View>
        )}
      </SafeAreaView>

      {/* Bottom action buttons */}
      <SafeAreaView style={styles.bottomBar} pointerEvents="box-none">
        <View style={styles.pillRow}>
          <TouchableOpacity style={styles.pill} onPress={() => openSheet('environment')} activeOpacity={0.8}>
            <Text style={styles.pillEmoji}>🌿</Text>
            <Text style={styles.pillLabel}>Env</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.pill} onPress={() => openSheet('accessories')} activeOpacity={0.8}>
            <Text style={styles.pillEmoji}>✨</Text>
            <Text style={styles.pillLabel}>Accessories</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.pill} onPress={() => openSheet('phrases')} activeOpacity={0.8}>
            <Text style={styles.pillEmoji}>💬</Text>
            <Text style={styles.pillLabel}>Phrases</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* Settings sheet */}
      <SettingsSheet
        visible={sheetVisible}
        initialTab={sheetTab}
        settings={settings}
        onUpdateSettings={updateSettings}
        onClose={() => setSheetVisible(false)}
      />
    </View>
  );
}

const SCREEN_HEIGHT = Dimensions.get('window').height;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#000',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
    padding: 32,
    gap: 16,
  },
  permEmoji: {
    fontSize: 64,
  },
  permTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.text,
    textAlign: 'center',
  },
  permHint: {
    fontSize: 15,
    color: Colors.textLight,
    textAlign: 'center',
    lineHeight: 22,
  },
  permBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 24,
    shadowColor: Colors.shadowPrimary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 8,
  },
  permBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  cameraWrapper: {
    ...StyleSheet.absoluteFillObject,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 30,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  headerTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerEmoji: {
    fontSize: 22,
  },
  headerText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  gearBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gearIcon: {
    fontSize: 20,
  },
  noKeyBadge: {
    marginHorizontal: 20,
    marginTop: 8,
    backgroundColor: Colors.secondary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  noKeyText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
  },
  errorBadge: {
    marginHorizontal: 20,
    marginTop: 8,
    backgroundColor: '#FFE0E0',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#C00',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 30,
  },
  pillRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingBottom: 24,
    paddingTop: 8,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  pillEmoji: {
    fontSize: 16,
  },
  pillLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
  },
});
