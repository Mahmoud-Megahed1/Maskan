import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadow } from '../theme';
import { Property } from '../types';
import { priceLabel } from '../utils';
import { useToggleSave } from '../hooks';
import { useNav } from '../navigation/types';

export function Stats({ p, size = 12 }: { p: Property; size?: number }) {
  const item = (icon: 'bed-outline' | 'water-outline' | 'resize-outline', text: string) => (
    <View style={s.stat}>
      <Ionicons name={icon} size={size + 2} color={colors.muted} />
      <Text style={{ fontSize: size, color: colors.text }}>{text}</Text>
    </View>
  );
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      {item('bed-outline', String(p.beds))}
      {item('water-outline', String(p.baths))}
      {item('resize-outline', `${p.area} m²`)}
    </View>
  );
}

export function Badge({ type }: { type: Property['listingType'] }) {
  return (
    <View style={[s.badge, { backgroundColor: type === 'sale' ? colors.primary : '#2563EB' }]}>
      <Text style={s.badgeText}>{type === 'sale' ? 'For Sale' : 'For Rent'}</Text>
    </View>
  );
}

interface Props {
  property: Property;
  variant?: 'grid' | 'row';
}

export default function PropertyCard({ property: p, variant = 'grid' }: Props) {
  const nav = useNav();
  const toggle = useToggleSave();
  const { width } = useWindowDimensions();
  const open = () => nav.navigate('PropertyDetails', { id: p.id });
  const cover = p.images[0];

  if (variant === 'row') {
    return (
      <TouchableOpacity activeOpacity={0.9} onPress={open} style={s.row}>
        {cover ? (
          <Image source={{ uri: cover }} style={s.rowImg} />
        ) : (
          <View style={[s.rowImg, { alignItems: 'center', justifyContent: 'center' }]}>
            <Ionicons name="home-outline" size={28} color={colors.muted} />
          </View>
        )}
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Badge type={p.listingType} />
          <Text style={s.title} numberOfLines={1}>
            {p.title}
          </Text>
          <View style={s.loc}>
            <Ionicons name="location" size={12} color={colors.primary} />
            <Text style={s.locText} numberOfLines={1}>
              {p.location}
            </Text>
          </View>
          <Text style={s.price}>{priceLabel(p)}</Text>
          <Stats p={p} />
        </View>
        <TouchableOpacity onPress={() => toggle.mutate(p)} disabled={toggle.isPending} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} style={s.rowHeart}>
          <Ionicons name={p.isSaved ? 'heart' : 'heart-outline'} size={22} color={p.isSaved ? colors.danger : colors.muted} />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  }

  const cardWidth = (width - 16 * 2 - 12) / 2;
  return (
    <TouchableOpacity activeOpacity={0.9} onPress={open} style={[s.card, { width: cardWidth }]}>
      <View>
        {cover ? (
          <Image source={{ uri: cover }} style={s.cardImg} />
        ) : (
          <View style={[s.cardImg, { alignItems: 'center', justifyContent: 'center' }]}>
            <Ionicons name="home-outline" size={30} color={colors.muted} />
          </View>
        )}
        <View style={s.badgePos}>
          <Badge type={p.listingType} />
        </View>
        <TouchableOpacity onPress={() => toggle.mutate(p)} disabled={toggle.isPending} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} style={s.heart}>
          <Ionicons name={p.isSaved ? 'heart' : 'heart-outline'} size={16} color={p.isSaved ? colors.danger : colors.text} />
        </TouchableOpacity>
      </View>
      <View style={{ padding: 10 }}>
        <Text style={s.title} numberOfLines={1}>
          {p.title}
        </Text>
        <View style={s.loc}>
          <Ionicons name="location" size={12} color={colors.primary} />
          <Text style={s.locText} numberOfLines={1}>
            {p.location}
          </Text>
        </View>
        <Text style={s.price} numberOfLines={1}>
          {priceLabel(p)}
        </Text>
        <Stats p={p} size={11} />
      </View>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.lg, overflow: 'hidden', marginBottom: 14, ...shadow.card },
  cardImg: { width: '100%', height: 110, backgroundColor: colors.surface },
  badgePos: { position: 'absolute', top: 8, left: 8 },
  badge: { alignSelf: 'flex-start', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { color: colors.white, fontSize: 10, fontWeight: '700' },
  heart: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 14, fontWeight: '700', color: colors.text, marginTop: 4 },
  loc: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2 },
  locText: { fontSize: 11, color: colors.muted, flexShrink: 1 },
  price: { fontSize: 13, fontWeight: '700', color: colors.text, marginVertical: 5 },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  row: {
    flexDirection: 'row',
    padding: 10,
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    ...shadow.card,
  },
  rowImg: { width: 92, height: 104, borderRadius: radius.md, backgroundColor: colors.surface },
  rowHeart: { position: 'absolute', top: 10, right: 12 },
});
