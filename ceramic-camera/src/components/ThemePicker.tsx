import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ENVIRONMENT_THEMES } from '../constants/themes';
import { Colors } from '../constants/colors';
import type { EnvironmentThemeId } from '../types';

interface Props {
  selected: EnvironmentThemeId;
  onSelect: (id: EnvironmentThemeId) => void;
}

export function ThemePicker({ selected, onSelect }: Props) {
  return (
    <View style={styles.grid}>
      {ENVIRONMENT_THEMES.map(theme => {
        const isActive = theme.id === selected;
        return (
          <TouchableOpacity
            key={theme.id}
            style={[styles.item, isActive && styles.itemActive]}
            onPress={() => onSelect(theme.id)}
            activeOpacity={0.75}
          >
            <LinearGradient
              colors={theme.colors}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.swatch}
            >
              <Text style={styles.emoji}>{theme.emoji}</Text>
            </LinearGradient>
            <Text style={[styles.label, isActive && styles.labelActive]}>{theme.label}</Text>
            {isActive && <View style={styles.activeDot} />}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingVertical: 8,
  },
  item: {
    width: '22%',
    alignItems: 'center',
    gap: 6,
  },
  itemActive: {
    // handled by activeDot
  },
  swatch: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 26,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textLight,
    textAlign: 'center',
  },
  labelActive: {
    color: Colors.highlight,
    fontWeight: '700',
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.highlight,
  },
});
