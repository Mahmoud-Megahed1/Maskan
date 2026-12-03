import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMutation } from '@tanstack/react-query';
import { Screen } from '../components/Common';
import Header from '../components/Header';
import Avatar from '../components/Avatar';
import Field from '../components/Field';
import Button from '../components/Button';
import { api, errorMessage } from '../api';
import { useAuth } from '../store/auth';
import { colors } from '../theme';
import { useNav } from '../navigation/types';
import { pickImages } from '../utils';

export default function EditProfileScreen() {
  const nav = useNav();
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [avatarUri, setAvatarUri] = useState<string | undefined>();

  const save = useMutation({
    mutationFn: () => api.updateProfile({ name: name.trim(), phone: phone.trim() || undefined, avatarUri }),
    onSuccess: async (u) => {
      await setUser(u);
      nav.goBack();
    },
    onError: (e) => Alert.alert('Could not save profile', errorMessage(e)),
  });

  const changePhoto = async () => {
    const [uri] = await pickImages(false);
    if (uri) setAvatarUri(uri);
  };

  return (
    <Screen>
      <Header title="Edit Profile" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
          <TouchableOpacity style={s.avatarBtn} onPress={changePhoto}>
            <Avatar name={name || '?'} uri={avatarUri ?? user?.avatar} size={96} />
            <View style={s.camera}>
              <Ionicons name="camera" size={16} color={colors.white} />
            </View>
          </TouchableOpacity>

          <Field label="Full name" icon="person-outline" value={name} onChangeText={setName} autoCapitalize="words" />
          <Field label="Phone" icon="call-outline" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="+20 100 000 0000" />
          <Text style={s.hint}>Email: {user?.email}</Text>

          <Button title="Save changes" onPress={() => (name.trim() ? save.mutate() : Alert.alert('Name is required'))} loading={save.isPending} style={{ marginTop: 20 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const s = StyleSheet.create({
  avatarBtn: { alignSelf: 'center', marginBottom: 24 },
  camera: { position: 'absolute', right: 0, bottom: 0, width: 30, height: 30, borderRadius: 15, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.white },
  hint: { color: colors.muted, fontSize: 12 },
});
