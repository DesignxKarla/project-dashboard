import React from 'react';
import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ENVIRONMENT_THEMES } from '../constants/themes';
import type { EnvironmentThemeId } from '../types';

interface Props {
  themeId: EnvironmentThemeId;
}

export function EnvironmentLayer({ themeId }: Props) {
  const theme = ENVIRONMENT_THEMES.find(t => t.id === themeId) ?? ENVIRONMENT_THEMES[0];

  return (
    <LinearGradient
      colors={theme.colors}
      start={{ x: 0, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={StyleSheet.absoluteFillObject}
    />
  );
}
