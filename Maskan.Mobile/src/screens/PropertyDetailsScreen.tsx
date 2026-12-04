import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Linking,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useMutation, useQuery } from '@tanstack/react-query';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Screen, Loading, ErrorState } from '../components/Common';
import Button from '../components/Button';
import { api, errorMessage } from '../api';
import { useToggleSave } from '../hooks';
import { useAuth } from '../store/auth';
import { colors, radius } from '../theme';
import { RootStackParamList } from '../navigation/types';
import { formatEGP, priceLabel } from '../utils';

type Props = NativeStackScreenProps<RootStackParamList, 'PropertyDetails'>;
type McIcon = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

const AMENITY_ICONS: Record<string, McIcon> = {
  'swimming pool': 'pool',
  gym: 'dumbbell',
  security: 'shield-check-outline',
  parking: 'parking',
  garden: 'flower-outline',
  elevator: 'elevator',
};

export default function PropertyDetailsScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const user = useAuth((s) => s.user);
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const toggle = useToggleSave();

  const { data: p, isLoading, error, refetch } = useQuery({ queryKey: ['property', id], queryFn: () => api.getProperty(id) });

  const chat = useMutation({
    mutationFn: () => api.startChat(id),
    onSuccess: (c) => navigation.navigate('Chat', { chatId: c.id, title: c.peer.name }),
    onError: (e) => Alert.alert('Could not start chat', errorMessage(e)),
  });

  if (isLoading) return <Screen><Loading /></Screen>;
  if (error || !p) return <Screen><ErrorState message={errorMessage(error)} onRetry={() => refetch()} /></Screen>;

  const call = async () => {
    const cleanPhone = p.agent.phone?.replace(/\s+/g, '');
    if (!cleanPhone) return Alert.alert('No phone number available');
    try {
      const supported = await Linking.canOpenURL(`tel:${cleanPhone}`);
      if (!supported) return Alert.alert('Dialer unavailable', 'This device cannot place phone calls.');
      await Linking.openURL(`tel:${cleanPhone}`);
    } catch {
      Alert.alert('Could not open dialer');
    }
  };

  const shareListing = async () => {
    try {
      await Share.share({ message: `${p.title} - ${p.location} - ${priceLabel(p)}` });
    } catch {
    }
  };

  const activeIndex = p.images.length > 0 ? Math.min(index, p.images.length - 1) : 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 110 }}>
        <View>
          {p.images.length > 0 ? (
            <FlatList
              data={p.images}
              keyExtractor={(u, i) => `${u}-${i}`}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
              renderItem={({ item }) => <Image source={{ uri: item }} style={{ width, height: 280, backgroundColor: colors.surface }} />}
            />
          ) : (
            <View style={{ width, height: 280, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="home-outline" size={54} color={colors.muted} />
              <Text style={{ color: colors.muted, fontSize: 12, marginTop: 6 }}>No photos uploaded</Text>
            </View>
          )}
          <View style={[s.topBar, { top: insets.top + 8 }]}>
            <TouchableOpacity style={s.roundBtn} onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={20} color={colors.text} />
            </TouchableOpacity>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity style={s.roundBtn} onPress={shareListing}>
                <Ionicons name="share-outline" size={20} color={colors.text} />
              </TouchableOpacity>
              <TouchableOpacity style={s.roundBtn} onPress={() => toggle.mutate(p)} disabled={toggle.isPending}>
                <Ionicons name={p.isSaved ? 'heart' : 'heart-outline'} size={20} color={p.isSaved ? colors.danger : colors.text} />
              </TouchableOpacity>
            </View>
          </View>
          {p.images.length > 0 && (
            <View style={s.counter}>
              <Text style={s.counterText}>
                {activeIndex + 1}/{p.images.length}
              </Text>
            </View>
          )}
        </View>

        <View style={s.sheet}>
          <Text style={s.title}>{p.title}</Text>
          <View style={s.loc}>
            <Ionicons name="location" size={14} color={colors.primary} />
            <Text style={s.locText}>{p.location}</Text>
          </View>
          <Text style={s.price}>{priceLabel(p)}</Text>

          {(p.estimatedFairPrice || p.dealRating) && (
            <View style={s.aiBox}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons name="sparkles" size={16} color={colors.primary} />
                <Text style={s.aiTitle}>
                  AI Valuation: {p.dealRating === 'good' ? 'Good Deal' : p.dealRating === 'bad' ? 'Overpriced' : 'Fair Price'}
                </Text>
              </View>
              {p.estimatedFairPrice ? (
                <Text style={s.aiSub}>
                  Estimated Fair Value: {formatEGP(p.estimatedFairPrice)}
                  {p.listingType === 'rent' ? ' / month' : ''}
                </Text>
              ) : null}
            </View>
          )}

          <View style={s.stats}>
            <View style={s.stat}>
              <Ionicons name="bed-outline" size={20} color={colors.text} />
              <Text style={s.statText}>{p.beds} Beds</Text>
            </View>
            <View style={s.stat}>
              <Ionicons name="water-outline" size={20} color={colors.text} />
              <Text style={s.statText}>{p.baths} Baths</Text>
            </View>
            <View style={s.stat}>
              <Ionicons name="resize-outline" size={20} color={colors.text} />
              <Text style={s.statText}>{p.area} m²</Text>
            </View>
          </View>

          <Text style={s.section}>Description</Text>
          <Text style={s.desc}>{p.description}</Text>

          {p.amenities.length > 0 && (
            <>
              <Text style={s.section}>Amenities</Text>
              <View style={s.amenities}>
                {p.amenities.map((a) => (
                  <View key={a} style={s.amenity}>
                    <MaterialCommunityIcons name={AMENITY_ICONS[a.toLowerCase()] ?? 'check-circle-outline'} size={18} color={colors.text} />
                    <Text style={s.amenityText}>{a}</Text>
                  </View>
                ))}
              </View>
            </>
          )}

          <TouchableOpacity
            style={s.mapBtn}
            onPress={() =>
              navigation.navigate('Map', {
                filters: { query: p.location },
                focusId: p.id,
                focusCoords: { latitude: p.latitude, longitude: p.longitude },
              })
            }
          >
            <Ionicons name="map-outline" size={18} color={colors.primary} />
            <Text style={{ color: colors.primary, fontWeight: '700' }}>View on map</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <View style={[s.footer, { paddingBottom: insets.bottom + 12 }]}>
        {user?.id && user.id === p.agent.id ? (
          <Button
            title="Edit Listing"
            onPress={() => navigation.navigate('AddListing', { property: p })}
            style={{ flex: 1 }}
            icon={<Ionicons name="create-outline" size={18} color={colors.white} />}
          />
        ) : (
          <>
            <Button
              title="Call"
              variant="outline"
              onPress={call}
              style={{ flex: 1 }}
              icon={<Ionicons name="call" size={18} color={colors.primary} />}
            />
            <Button
              title="Message"
              onPress={() => chat.mutate()}
              loading={chat.isPending}
              style={{ flex: 1 }}
              icon={<Ionicons name="chatbubble-ellipses-outline" size={18} color={colors.white} />}
            />
          </>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  topBar: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' },
  roundBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' },
  counter: { position: 'absolute', right: 16, bottom: 36, backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 },
  counterText: { color: colors.white, fontSize: 12, fontWeight: '600' },
  sheet: { marginTop: -20, backgroundColor: colors.bg, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: 20 },
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  loc: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  locText: { color: colors.muted, fontSize: 13 },
  price: { fontSize: 20, fontWeight: '800', color: colors.text, marginTop: 12 },
  aiBox: { marginTop: 12, padding: 12, borderRadius: radius.md, backgroundColor: colors.primaryLight },
  aiTitle: { fontSize: 13, fontWeight: '800', color: colors.primaryDark },
  aiSub: { fontSize: 12, color: colors.text, marginTop: 4 },
  stats: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statText: { fontSize: 13, color: colors.text },
  section: { fontSize: 16, fontWeight: '800', color: colors.text, marginTop: 24, marginBottom: 8 },
  desc: { fontSize: 13, color: colors.muted, lineHeight: 20 },
  amenities: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 },
  amenity: { width: '33.3%', flexDirection: 'row', alignItems: 'center', gap: 6 },
  amenityText: { fontSize: 12, color: colors.text, flexShrink: 1 },
  mapBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 24, paddingVertical: 12, borderRadius: radius.md, backgroundColor: colors.primaryLight },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingTop: 12, backgroundColor: colors.bg, borderTopWidth: 1, borderTopColor: colors.border },
});
