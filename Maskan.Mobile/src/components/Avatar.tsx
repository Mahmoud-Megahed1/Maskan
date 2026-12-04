import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

interface Props {
  name: string;
  uri?: string;
  size?: number;
}

export default function Avatar({ name, uri, size = 48 }: Props) {
  const box = { width: size, height: size, borderRadius: size / 2 };
  if (uri) return <Image source={{ uri }} style={[box, { backgroundColor: colors.surface }]} />;
  return (
    <View style={[box, s.fallback]}>
      <Text style={[s.letter, { fontSize: size * 0.4 }]}>{name.trim().charAt(0).toUpperCase() || '?'}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  fallback: { backgroundColor: '#1F2937', alignItems: 'center', justifyContent: 'center' },
  letter: { color: colors.white, fontWeight: '600' },
});
