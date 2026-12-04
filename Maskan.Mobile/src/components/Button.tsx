import React from 'react';
import { ActivityIndicator, StyleProp, StyleSheet, Text, TouchableOpacity, ViewStyle } from 'react-native';
import { colors, radius } from '../theme';

interface Props {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'light';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  icon?: React.ReactNode;
}

export default function Button({ title, onPress, variant = 'primary', loading, disabled, style, icon }: Props) {
  const v = variants[variant];
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled || loading}
      style={[s.base, v.container, (disabled || loading) && { opacity: 0.6 }, style]}
    >
      {loading ? (
        <ActivityIndicator color={v.textColor} />
      ) : (
        <>
          {icon}
          <Text style={[s.text, { color: v.textColor }]}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const variants = {
  primary: { container: { backgroundColor: colors.primary } as ViewStyle, textColor: colors.white },
  light: { container: { backgroundColor: colors.accent } as ViewStyle, textColor: colors.white },
  outline: {
    container: { backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.primary } as ViewStyle,
    textColor: colors.primary,
  },
};

const s = StyleSheet.create({
  base: {
    height: 50,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
  },
  text: { fontSize: 16, fontWeight: '600' },
});
