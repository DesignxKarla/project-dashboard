import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '../constants/colors';
import type { Accessory } from '../types';

interface Props {
  accessories: Accessory[];
  onToggle: (id: string) => void;
}

export function AccessoryPicker({ accessories, onToggle }: Props) {
  return (
    <View style={styles.grid}>
      {accessories.map(acc => (
        <TouchableOpacity
          key={acc.id}
          style={[styles.item, acc.active && styles.itemActive]}
          onPress={() => onToggle(acc.id)}
          activeOpacity={0.7}
        >
          <Text style={styles.emoji}>{acc.emoji}</Text>
          <Text style={[styles.label, acc.active && styles.labelActive]}>{acc.label}</Text>
          <View style={[styles.check, acc.active && styles.checkActive]}>
            {acc.active && <Text style={styles.checkMark}>✓</Text>}
          </View>
        </TouchableOpacity>
      ))}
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
    width: '29%',
    alignItems: 'center',
    backgroundColor: Colors.border,
    borderRadius: 20,
    paddingVertical: 14,
    gap: 4,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  itemActive: {
    backgroundColor: '#FFF0F7',
    borderColor: Colors.primary,
  },
  emoji: {
    fontSize: 32,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textLight,
  },
  labelActive: {
    color: Colors.primary,
  },
  check: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.textLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  checkMark: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 14,
  },
});
