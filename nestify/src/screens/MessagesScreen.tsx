import React, { useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Screen, Loading, EmptyState, ErrorState } from '../components/Common';
import Header from '../components/Header';
import Avatar from '../components/Avatar';
import { api, errorMessage } from '../api';
import { POLL_INTERVAL_MS } from '../config';
import { colors } from '../theme';
import { useNav } from '../navigation/types';
import { timeLabel } from '../utils';

export default function MessagesScreen() {
  const nav = useNav();
  const [tab, setTab] = useState<'chats' | 'notifications'>('chats');
  const chats = useQuery({ queryKey: ['chats'], queryFn: () => api.getChats(), refetchInterval: POLL_INTERVAL_MS * 2 });
  const notes = useQuery({ queryKey: ['notifications'], queryFn: () => api.getNotifications() });
  const active = tab === 'chats' ? chats : notes;

  return (
    <Screen>
      <Header title="Messages" hideBack />
      <View style={s.tabs}>
        {(['chats', 'notifications'] as const).map((t) => (
          <TouchableOpacity key={t} style={[s.tab, tab === t && s.tabActive]} onPress={() => setTab(t)}>
            <Text style={[s.tabText, tab === t && { color: colors.primary }]}>{t === 'chats' ? 'Chats' : 'Notifications'}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {active.isLoading ? (
        <Loading />
      ) : active.error ? (
        <ErrorState message={errorMessage(active.error)} onRetry={() => active.refetch()} />
      ) : tab === 'chats' ? (
        <FlatList
          data={chats.data}
          keyExtractor={(c) => c.id}
          renderItem={({ item }) => (
            <TouchableOpacity style={s.row} onPress={() => nav.navigate('Chat', { chatId: item.id, title: item.peer.name })}>
              <Avatar name={item.peer.name} uri={item.peer.avatar} size={52} />
              <View style={{ flex: 1, marginHorizontal: 12 }}>
                <Text style={s.name}>{item.peer.name}</Text>
                <Text style={s.last} numberOfLines={1}>
                  {item.peer.subtitle ? `${item.peer.subtitle}\n` : ''}
                  {item.lastMessage || 'Say hello 👋'}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 6 }}>
                <Text style={s.time}>{timeLabel(item.updatedAt)}</Text>
                {item.unread > 0 && (
                  <View style={s.unread}>
                    <Text style={s.unreadText}>{item.unread}</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={<EmptyState icon="chatbubbles-outline" title="No conversations yet" subtitle="Message an agent from a property page." />}
          refreshControl={<RefreshControl refreshing={chats.isRefetching} onRefresh={() => chats.refetch()} tintColor={colors.primary} />}
          contentContainerStyle={{ flexGrow: 1 }}
        />
      ) : (
        <FlatList
          data={notes.data}
          keyExtractor={(n) => n.id}
          renderItem={({ item }) => (
            <View style={s.note}>
              <Text style={s.name}>{item.title}</Text>
              <Text style={s.last}>{item.body}</Text>
              <Text style={[s.time, { marginTop: 6 }]}>{timeLabel(item.createdAt)}</Text>
            </View>
          )}
          ListEmptyComponent={<EmptyState icon="notifications-outline" title="No notifications" />}
          refreshControl={<RefreshControl refreshing={notes.isRefetching} onRefresh={() => notes.refetch()} tintColor={colors.primary} />}
          contentContainerStyle={{ flexGrow: 1 }}
        />
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.border, marginHorizontal: 16 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 12, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: colors.primary },
  tabText: { fontSize: 14, fontWeight: '700', color: colors.muted },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14 },
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  last: { fontSize: 12, color: colors.muted, marginTop: 2 },
  time: { fontSize: 11, color: colors.muted },
  unread: { minWidth: 20, height: 20, borderRadius: 10, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  unreadText: { color: colors.white, fontSize: 11, fontWeight: '700' },
  note: { paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.border },
});
