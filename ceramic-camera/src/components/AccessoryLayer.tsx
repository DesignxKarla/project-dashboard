import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Accessory } from '../types';

interface Props {
  accessories: Accessory[];
  containerWidth: number;
  containerHeight: number;
}

export function AccessoryLayer({ accessories, containerWidth, containerHeight }: Props) {
  const active = accessories.filter(a => a.active);
  if (active.length === 0 || containerWidth === 0) return null;

  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      {active.map(accessory => (
        <Text
          key={accessory.id}
          style={[
            styles.emoji,
            {
              fontSize: accessory.size,
              left: (accessory.position.xPct / 100) * containerWidth - accessory.size / 2,
              top: (accessory.position.yPct / 100) * containerHeight - accessory.size / 2,
            },
          ]}
        >
          {accessory.emoji}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  emoji: {
    position: 'absolute',
  },
});
