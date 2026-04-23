import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { Colors } from '../constants/colors';

interface Props {
  phrase: string | null;
  status: string;
}

export function PhraseOverlay({ phrase, status }: Props) {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.7);
  const translateY = useSharedValue(20);

  const prevPhraseRef = useRef<string | null>(null);

  useEffect(() => {
    if (phrase && phrase !== prevPhraseRef.current) {
      prevPhraseRef.current = phrase;
      opacity.value = withTiming(1, { duration: 200 });
      scale.value = withSpring(1, { mass: 0.5, damping: 12, stiffness: 200 });
      translateY.value = withSpring(0, { mass: 0.5, damping: 12 });
    } else if (!phrase) {
      opacity.value = withTiming(0, { duration: 400 });
      scale.value = withTiming(0.85, { duration: 300 });
      translateY.value = withTiming(10, { duration: 300 });
      prevPhraseRef.current = null;
    }
  }, [phrase]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));

  if (!phrase && status !== 'detected') return null;

  return (
    <View style={styles.container} pointerEvents="none">
      <Animated.View style={[styles.card, animStyle]}>
        <Text style={styles.phrase}>{phrase ?? prevPhraseRef.current}</Text>
      </Animated.View>
      {status === 'detecting' && (
        <View style={styles.indicator}>
          <Text style={styles.indicatorText}>👀 Looking…</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
    alignItems: 'center',
    zIndex: 20,
  },
  card: {
    backgroundColor: Colors.secondary,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 28,
    shadowColor: Colors.shadowPrimary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 10,
    maxWidth: 340,
  },
  phrase: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.text,
    textAlign: 'center',
    lineHeight: 28,
  },
  indicator: {
    marginTop: 10,
    backgroundColor: 'rgba(255,255,255,0.85)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
  },
  indicatorText: {
    fontSize: 13,
    color: Colors.textLight,
    fontWeight: '600',
  },
});
