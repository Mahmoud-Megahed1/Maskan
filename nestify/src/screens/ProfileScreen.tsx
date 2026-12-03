import React from 'react';
import { Alert, Image, ImageBackground, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components/Common';
import Avatar from '../components/Avatar';
import { useAuth } from '../store/auth';
import { queryClient } from '../queryClient';
import { colors, radius } from '../theme';
import { useNav } from '../navigation/types';
import { IconName } from '../icons';

export default function ProfileScreen() {
  const nav = useNav();
  const { user, logout } = useAuth();

  const items: { label: string; icon: IconName; onPress: () => void }[] = [
    { label: 'My Listings', icon: 'home-outline', onPress: () => nav.navigate('MyListings') },
    { label: 'AI Price Estimator', icon: 'sparkles-outline', onPress: () => nav.navigate('Valuation') },
    { label: 'Saved Properties', icon: 'heart-outline', onPress: () => nav.navigate('Tabs', { screen: 'Saved' }) },
    { label: 'Messages', icon: 'chatbox-ellipses-outline', onPress: () => nav.navigate('Tabs', { screen: 'Messages' }) },
    {
      label: 'About Maskan',
      icon: 'information-circle-outline',
      onPress: () => Alert.alert('Maskan AI v1.0', 'Smart Egyptian Real Estate Platform powered by ASP.NET Core & AI Valuation.'),
    },
    {
      label: 'Help & Support',
      icon: 'help-circle-outline',
      onPress: () => Alert.alert('Help & Support', 'Contact Maskan Support at support@maskan.app or call +20 100 000 0000.'),
    },
  ];

  const confirmLogout = () =>
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: async () => {
          queryClient.clear();
          await logout();
        },
      },
    ]);

  return (
    <Screen edges={[]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ImageBackground source={{ uri: 'https://picsum.photos/seed/maskan-cover/900/500' }} style={s.cover}>
          <View style={s.coverOverlay} />
        </ImageBackground>

        <View style={s.body}>
          <View style={s.avatarWrap}>
            <Avatar name={user?.name ?? '?'} uri={user?.avatar} size={72} />
          </View>
          <View style={s.nameRow}>
            <View style={{ flex: 1 }}>
              <Text style={s.name}>{user?.name}</Text>
              <Text style={s.email}>{user?.email}</Text>
            </View>
            <TouchableOpacity style={s.editBtn} onPress={() => nav.navigate('EditProfile')}>
              <Ionicons name="create-outline" size={14} color={colors.text} />
              <Text style={s.editText}>Edit Profile</Text>
            </TouchableOpacity>
          </View>

          <View style={{ marginTop: 20 }}>
            {items.map((it) => (
              <TouchableOpacity key={it.label} style={s.item} onPress={it.onPress}>
                <Ionicons name={it.icon} size={22} color={colors.text} />
                <Text style={s.itemText}>{it.label}</Text>
                <Ionicons name="chevron-forward" size={18} color={colors.muted} />
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={s.item} onPress={confirmLogout}>
              <Ionicons name="log-out-outline" size={22} color={colors.danger} />
              <Text style={[s.itemText, { color: colors.danger }]}>Log Out</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  cover: { height: 150 },
  coverOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.25)' },
  body: { marginTop: -24, backgroundColor: colors.bg, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, paddingHorizontal: 20, paddingBottom: 30 },
  avatarWrap: { marginTop: -36, width: 80, height: 80, borderRadius: 40, borderWidth: 4, borderColor: colors.white, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
  nameRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  name: { fontSize: 20, fontWeight: '800', color: colors.text },
  email: { fontSize: 13, color: colors.muted, marginTop: 2 },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.border },
  editText: { fontSize: 12, fontWeight: '600', color: colors.text },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  itemText: { flex: 1, fontSize: 15, color: colors.text },
});
