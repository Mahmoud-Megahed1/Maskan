import React, { useEffect, useState } from 'react';
import { Alert, FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen, Loading, ErrorState, EmptyState } from '../components/Common';
import Header from '../components/Header';
import { api, errorMessage } from '../api';
import { POLL_INTERVAL_MS } from '../config';
import { useAuth } from '../store/auth';
import { colors, radius } from '../theme';
import { RootStackParamList } from '../navigation/types';
import { timeLabel } from '../utils';

type Props = NativeStackScreenProps<RootStackParamList, 'Chat'>;

export default function ChatScreen({ route }: Props) {
  const { chatId, title } = route.params;
  const me = useAuth((s) => s.user);
  const isFocused = useIsFocused();
  const qc = useQueryClient();
  const [text, setText] = useState('');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['messages', chatId],
    queryFn: () => api.getMessages(chatId),
    refetchInterval: isFocused ? POLL_INTERVAL_MS : false,
  });

  useEffect(() => {
    if (data) {
      qc.invalidateQueries({ queryKey: ['chats'] });
    }
  }, [data, qc]);

  const send = useMutation({
    mutationFn: (t: string) => api.sendMessage(chatId, t),
    onSuccess: () => {
      setText('');
      qc.invalidateQueries({ queryKey: ['messages', chatId] });
      qc.invalidateQueries({ queryKey: ['chats'] });
    },
    onError: (e) => Alert.alert('Could not send message', errorMessage(e)),
  });

  const submit = () => {
    const t = text.trim();
    if (!t || send.isPending) return;
    send.mutate(t);
  };

  const messages = [...(data ?? [])].reverse();

  return (
    <Screen edges={['top', 'bottom']}>
      <Header title={title} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        {isLoading ? (
          <Loading />
        ) : error ? (
          <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
        ) : messages.length === 0 ? (
          <View style={{ flex: 1, padding: 16 }}>
            <EmptyState icon="chatbubble-outline" title="No messages yet" subtitle="Send the first message." />
          </View>
        ) : (
          <FlatList
            data={messages}
            inverted
            keyExtractor={(m) => m.id}
            renderItem={({ item }) => {
              const mine = item.senderId === me?.id || item.senderId === 'me';
              return (
                <View style={[s.bubble, mine ? s.mine : s.theirs]}>
                  <Text style={{ color: mine ? colors.white : colors.text, fontSize: 14 }}>{item.text}</Text>
                  <Text style={[s.time, { color: mine ? 'rgba(255,255,255,0.8)' : colors.muted }]}>{timeLabel(item.createdAt)}</Text>
                </View>
              );
            }}
            contentContainerStyle={{ padding: 16, flexGrow: 1 }}
          />
        )}
        <View style={s.inputRow}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Type a message..."
            placeholderTextColor={colors.muted}
            style={s.input}
            maxLength={2000}
            multiline
          />
          <TouchableOpacity
            onPress={submit}
            style={[s.send, (!text.trim() || send.isPending) && { opacity: 0.5 }]}
            disabled={!text.trim() || send.isPending}
          >
            <Ionicons name="send" size={18} color={colors.white} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const s = StyleSheet.create({
  bubble: { maxWidth: '78%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.lg, marginBottom: 8 },
  mine: { alignSelf: 'flex-end', backgroundColor: colors.primary, borderBottomRightRadius: 4 },
  theirs: { alignSelf: 'flex-start', backgroundColor: colors.surface, borderBottomLeftRadius: 4 },
  time: { fontSize: 10, marginTop: 4, alignSelf: 'flex-end' },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, padding: 12, borderTopWidth: 1, borderTopColor: colors.border },
  input: { flex: 1, maxHeight: 110, minHeight: 44, borderRadius: radius.lg, backgroundColor: colors.surface, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 12, fontSize: 14, color: colors.text },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
});
