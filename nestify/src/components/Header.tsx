import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';
import { useNav } from '../navigation/types';

interface Props {
  title: string;
  right?: React.ReactNode;
  onBack?: () => void;
  hideBack?: boolean;
}

export default function Header({ title, right, onBack, hideBack }: Props) {
  const nav = useNav();
  return (
    <View style={s.row}>
      {!hideBack && (
        <TouchableOpacity
          onPress={onBack ?? (() => nav.goBack())}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={{ marginRight: 14 }}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
      )}
      <Text style={s.title} numberOfLines={1}>
        {title}
      </Text>
      {right}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  title: { flex: 1, fontSize: 20, fontWeight: '700', color: colors.text },
});
