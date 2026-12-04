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

export default function RegisterScreen() {
  const nav = useNav();
  const setSession = useAuth((s) => s.setSession);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName || !trimmedEmail || !password || !confirmPassword) return setError('Fill in all the fields');
    if (trimmedName.length < 3 || trimmedName.length > 100) return setError('Name must be between 3 and 100 characters');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) return setError('Enter a valid email address');
    if (password.length < 6 || password.length > 128) return setError('Password must be between 6 and 128 characters');
    if (password !== confirmPassword) return setError('Passwords do not match');
    setError('');
    setLoading(true);
    try {
      const { token, user } = await api.register(trimmedName, trimmedEmail, password, confirmPassword);
      await setSession(token, user);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => nav.goBack()} style={{ marginBottom: 24 }}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={s.title}>Create account</Text>
          <Text style={s.sub}>Join Maskan and find your next home</Text>

          <View style={{ marginTop: 28 }}>
            <Field label="Full name" icon="person-outline" value={name} onChangeText={setName} placeholder="Your name" autoCapitalize="words" />
            <Field label="Email" icon="mail-outline" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" />
            <Field label="Password" icon="lock-closed-outline" value={password} onChangeText={setPassword} placeholder="At least 6 characters" secure />
            <Field label="Confirm password" icon="lock-closed-outline" value={confirmPassword} onChangeText={setConfirmPassword} placeholder="Re-enter your password" secure />
          </View>
          {error ? <Text style={s.error}>{error}</Text> : null}
          <Button title="Create account" onPress={submit} loading={loading} style={{ marginTop: 8 }} />

          <View style={s.footer}>
            <Text style={{ color: colors.muted }}>Already have an account? </Text>
            <TouchableOpacity onPress={() => nav.replace('Login')}>
              <Text style={{ color: colors.primary, fontWeight: '700' }}>Login</Text>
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
