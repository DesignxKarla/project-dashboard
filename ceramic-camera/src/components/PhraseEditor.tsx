import React, { useRef } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Colors } from '../constants/colors';

interface Props {
  phrases: string[];
  onChange: (phrases: string[]) => void;
}

export function PhraseEditor({ phrases, onChange }: Props) {
  const inputRefs = useRef<Record<number, TextInput | null>>({});

  function update(index: number, value: string) {
    const next = [...phrases];
    next[index] = value;
    onChange(next);
  }

  function remove(index: number) {
    const next = phrases.filter((_, i) => i !== index);
    onChange(next);
  }

  function add() {
    onChange([...phrases, '']);
    setTimeout(() => inputRefs.current[phrases.length]?.focus(), 100);
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {phrases.map((phrase, index) => (
          <View key={index} style={styles.row}>
            <TextInput
              ref={ref => { inputRefs.current[index] = ref; }}
              style={styles.input}
              value={phrase}
              onChangeText={val => update(index, val)}
              placeholder="Enter an encouraging phrase…"
              placeholderTextColor={Colors.textLight}
              multiline
            />
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => remove(index)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={styles.deleteIcon}>✕</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
      <TouchableOpacity style={styles.addBtn} onPress={add} activeOpacity={0.75}>
        <Text style={styles.addIcon}>＋</Text>
        <Text style={styles.addLabel}>Add phrase</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 10,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: Colors.text,
    borderWidth: 1.5,
    borderColor: Colors.border,
    minHeight: 46,
  },
  deleteBtn: {
    marginTop: 12,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFE0E0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteIcon: {
    fontSize: 12,
    color: '#E05',
    fontWeight: '700',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    marginTop: 8,
    backgroundColor: Colors.background,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
  },
  addIcon: {
    fontSize: 18,
    color: Colors.primary,
    fontWeight: '700',
  },
  addLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primary,
  },
});
