import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Button from '../components/Button';
import Field from '../components/Field';
import { Screen } from '../components/Common';
import { api, errorMessage } from '../api';
import { useAuth } from '../store/auth';
import { colors } from '../theme';
import { useNav } from '../navigation/types';

export default function LoginScreen() {
  const nav = useNav();
  const setSession = useAuth((s) => s.setSession);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    if (!email.trim() || !password) return setError('Enter your email and password');
    setError('');
    setLoading(true);
    try {
      const { token, user } = await api.login(email.trim(), password);
      await setSession(token, user);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => nav.goBack()} style={{ marginBottom: 24 }}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={s.title}>Welcome back</Text>
          <Text style={s.sub}>Log in to continue to Maskan</Text>

          <View style={{ marginTop: 28 }}>
            <Field label="Email" icon="mail-outline" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" />
            <Field label="Password" icon="lock-closed-outline" value={password} onChangeText={setPassword} placeholder="Your password" secure />
          </View>
          {error ? <Text style={s.error}>{error}</Text> : null}
          <Button title="Login" onPress={submit} loading={loading} style={{ marginTop: 8 }} />

          <View style={s.footer}>
            <Text style={{ color: colors.muted }}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => nav.replace('Register')}>
              <Text style={{ color: colors.primary, fontWeight: '700' }}>Sign up</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const s = StyleSheet.create({
  body: { padding: 24 },
  title: { fontSize: 28, fontWeight: '800', color: colors.text },
  sub: { marginTop: 6, color: colors.muted, fontSize: 14 },
  error: { color: colors.danger, marginBottom: 8, fontSize: 13 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
});
