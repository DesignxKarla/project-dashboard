import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { Colors } from '../constants/colors';
import { ThemePicker } from './ThemePicker';
import { AccessoryPicker } from './AccessoryPicker';
import { PhraseEditor } from './PhraseEditor';
import type { CameraSettings, EnvironmentThemeId, Accessory } from '../types';

type Tab = 'environment' | 'accessories' | 'phrases' | 'settings';

interface Props {
  visible: boolean;
  initialTab?: Tab;
  settings: CameraSettings;
  onUpdateSettings: (updates: Partial<CameraSettings>) => void;
  onClose: () => void;
}

const TABS: { id: Tab; emoji: string; label: string }[] = [
  { id: 'environment', emoji: '🌿', label: 'Env' },
  { id: 'accessories', emoji: '✨', label: 'Accessories' },
  { id: 'phrases',     emoji: '💬', label: 'Phrases' },
  { id: 'settings',   emoji: '⚙️', label: 'Settings' },
];

export function SettingsSheet({ visible, initialTab = 'environment', settings, onUpdateSettings, onClose }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>(initialTab);
  const translateY = useSharedValue(visible ? 0 : 600);

  React.useEffect(() => {
    if (visible) {
      translateY.value = withSpring(0, { mass: 0.7, damping: 18, stiffness: 180 });
    } else {
      translateY.value = withTiming(600, { duration: 280 });
    }
  }, [visible]);

  React.useEffect(() => {
    if (visible) setActiveTab(initialTab);
  }, [initialTab, visible]);

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  if (!visible) return null;

  function toggleAccessory(id: string) {
    const next = settings.accessories.map(a =>
      a.id === id ? { ...a, active: !a.active } : a
    );
    onUpdateSettings({ accessories: next });
  }

  return (
    <>
      <TouchableOpacity style={styles.backdrop} onPress={onClose} activeOpacity={1} />
      <Animated.View style={[styles.sheet, sheetStyle]}>
        <View style={styles.handle} />

        {/* Tab bar */}
        <View style={styles.tabBar}>
          {TABS.map(tab => (
            <TouchableOpacity
              key={tab.id}
              style={[styles.tab, activeTab === tab.id && styles.tabActive]}
              onPress={() => setActiveTab(tab.id)}
              activeOpacity={0.7}
            >
              <Text style={styles.tabEmoji}>{tab.emoji}</Text>
              <Text style={[styles.tabLabel, activeTab === tab.id && styles.tabLabelActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.content}
        >
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {activeTab === 'environment' && (
              <ThemePicker
                selected={settings.environmentId}
                onSelect={(id: EnvironmentThemeId) => onUpdateSettings({ environmentId: id })}
              />
            )}
            {activeTab === 'accessories' && (
              <AccessoryPicker
                accessories={settings.accessories}
                onToggle={toggleAccessory}
              />
            )}
            {activeTab === 'phrases' && (
              <PhraseEditor
                phrases={settings.phrases}
                onChange={phrases => onUpdateSettings({ phrases })}
              />
            )}
            {activeTab === 'settings' && (
              <ApiKeySettings
                apiKey={settings.apiKey}
                onChangeApiKey={apiKey => onUpdateSettings({ apiKey })}
              />
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </Animated.View>
    </>
  );
}

function ApiKeySettings({ apiKey, onChangeApiKey }: { apiKey: string; onChangeApiKey: (v: string) => void }) {
  return (
    <View style={apiStyles.container}>
      <Text style={apiStyles.heading}>Anthropic API Key</Text>
      <Text style={apiStyles.hint}>
        Used to detect ceramic figures via Claude vision. Your key is stored only on this device.
      </Text>
      <TextInput
        style={apiStyles.input}
        value={apiKey}
        onChangeText={onChangeApiKey}
        placeholder="sk-ant-…"
        placeholderTextColor={Colors.textLight}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
      />
      {apiKey.length > 0 && (
        <View style={apiStyles.badge}>
          <Text style={apiStyles.badgeText}>✓ Key saved</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
    zIndex: 50,
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingBottom: 40,
    zIndex: 51,
    maxHeight: '75%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 20,
  },
  handle: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 4,
  },
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: Colors.background,
  },
  tabActive: {
    backgroundColor: Colors.highlight,
  },
  tabEmoji: {
    fontSize: 18,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.textLight,
    marginTop: 2,
  },
  tabLabelActive: {
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
});

const apiStyles = StyleSheet.create({
  container: {
    paddingVertical: 8,
    gap: 12,
  },
  heading: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
  },
  hint: {
    fontSize: 13,
    color: Colors.textLight,
    lineHeight: 18,
  },
  input: {
    backgroundColor: Colors.background,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 15,
    color: Colors.text,
    borderWidth: 1.5,
    borderColor: Colors.border,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#E8FFF0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.accent,
  },
});
