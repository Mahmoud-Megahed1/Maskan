import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView, Edge } from 'react-native-safe-area-context';
import { colors } from '../theme';
import { IconName } from '../icons';

export function Screen({ children, edges = ['top'] }: { children: React.ReactNode; edges?: Edge[] }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={edges}>
      {children}
    </SafeAreaView>
  );
}

export function Loading() {
  return (
    <View style={s.center}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

export function EmptyState({ icon = 'home-outline', title, subtitle }: { icon?: IconName; title: string; subtitle?: string }) {
  return (
    <View style={s.center}>
      <Ionicons name={icon} size={48} color={colors.border} />
      <Text style={s.title}>{title}</Text>
      {subtitle ? <Text style={s.sub}>{subtitle}</Text> : null}
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={s.center}>
      <Ionicons name="cloud-offline-outline" size={48} color={colors.border} />
      <Text style={s.title}>Something went wrong</Text>
      <Text style={s.sub}>{message}</Text>
      {onRetry ? (
        <Text style={[s.sub, { color: colors.primary, fontWeight: '700', marginTop: 12 }]} onPress={onRetry}>
          Try again
        </Text>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  title: { marginTop: 12, fontSize: 16, fontWeight: '700', color: colors.text, textAlign: 'center' },
  sub: { marginTop: 6, fontSize: 13, color: colors.muted, textAlign: 'center' },
});
