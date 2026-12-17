import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme';

interface Props {
  label: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
}

/**
 * Compact numeric stepper for integer counts such as bedrooms and bathrooms.
 */
export default function StepperField({ label, value, min = 0, max = 30, onChange }: Props) {
  const canDec = value > min;
  const canInc = value < max;

  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={s.label}>{label}</Text>
      <View style={s.box}>
        <TouchableOpacity
          style={[s.btn, !canDec && s.disabled]}
          disabled={!canDec}
          onPress={() => onChange(Math.max(min, value - 1))}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        >
          <Ionicons name="remove" size={18} color={canDec ? colors.primary : colors.muted} />
        </TouchableOpacity>
        <Text style={s.val}>{value}</Text>
        <TouchableOpacity
          style={[s.btn, !canInc && s.disabled]}
          disabled={!canInc}
          onPress={() => onChange(Math.min(max, value + 1))}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        >
          <Ionicons name="add" size={18} color={canInc ? colors.primary : colors.muted} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 6 },
  box: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  btn: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { backgroundColor: colors.white, opacity: 0.5 },
  val: { fontSize: 16, fontWeight: '800', color: colors.text, minWidth: 24, textAlign: 'center' },
});
