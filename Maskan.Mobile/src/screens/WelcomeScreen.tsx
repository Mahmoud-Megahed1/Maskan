import React from 'react';
import { ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../components/Button';
import { colors } from '../theme';
import { useNav } from '../navigation/types';

export default function WelcomeScreen() {
  const nav = useNav();
  return (
    <ImageBackground source={{ uri: 'https://picsum.photos/seed/maskan-welcome/900/1600' }} style={{ flex: 1 }}>
      <StatusBar style="light" />
      <View style={s.overlay}>
        <SafeAreaView style={{ flex: 1 }}>
          <View style={s.logoWrap}>
            <View style={s.logoRow}>
              <Ionicons name="home-outline" size={44} color={colors.accent} />
              <Text style={s.logoText}>Maskan</Text>
            </View>
            <Text style={s.tagline}>Find Your Next Home</Text>
          </View>

          <View style={s.bottom}>
            <Text style={s.headline}>Better Homes{'\n'}Bigger Dreams</Text>
            <Text style={s.sub}>Discover the best properties, whether you're buying, renting, or just exploring.</Text>
            <Button title="Get Started" variant="light" onPress={() => nav.navigate('Register')} style={{ marginTop: 24 }} />
            <TouchableOpacity onPress={() => nav.navigate('Login')} style={{ alignItems: 'center', marginTop: 18 }}>
              <Text style={s.login}>Login</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    </ImageBackground>
  );
}

const s = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(5, 20, 40, 0.62)', paddingHorizontal: 24 },
  logoWrap: { alignItems: 'center', marginTop: 56 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoText: { fontSize: 36, fontWeight: '800', color: colors.white },
  tagline: { marginTop: 8, color: colors.white, fontSize: 14 },
  bottom: { flex: 1, justifyContent: 'flex-end', paddingBottom: 20 },
  headline: { fontSize: 34, fontWeight: '800', color: colors.white, lineHeight: 40 },
  sub: { marginTop: 10, fontSize: 14, color: 'rgba(255,255,255,0.85)', lineHeight: 20 },
  login: { color: colors.white, fontSize: 16, fontWeight: '600', textDecorationLine: 'underline' },
});
