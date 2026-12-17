import { Alert, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Property, SearchFilters } from './types';

export const formatEGP = (n: number) => `${Math.round(n).toLocaleString('en-US')} EGP`;

export const priceLabel = (p: Pick<Property, 'price' | 'listingType'>) =>
  p.listingType === 'rent' ? `${formatEGP(p.price)} / month` : formatEGP(p.price);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function normalizeUtcIso(iso: string): string {
  const trimmed = iso.trim();
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?$/.test(trimmed)) {
    return `${trimmed}Z`;
  }
  return trimmed;
}

export function timeLabel(iso: string): string {
  if (!iso) return '';
  const d = new Date(normalizeUtcIso(iso));
  if (Number.isNaN(d.getTime())) return '';
  const now = new Date();
  const startOfDay = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diffDays = Math.round((startOfDay(now) - startOfDay(d)) / 86400000);
  if (diffDays <= 0) {
    const h = d.getHours();
    const m = String(d.getMinutes()).padStart(2, '0');
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${String(h12).padStart(2, '0')}:${m} ${h >= 12 ? 'PM' : 'AM'}`;
  }
  if (diffDays === 1) return 'Yesterday';
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

export function filtersLabel(f: SearchFilters): string {
  const parts: string[] = [];
  if (f.propertyType) parts.push(f.propertyType);
  if (f.listingType) parts.push(f.listingType === 'sale' ? 'For Sale' : 'For Rent');
  if (f.query) parts.push(f.query);
  if (f.bedrooms) parts.push(`${f.bedrooms}+ beds`);
  return parts.length ? parts.join(' · ') : 'All properties';
}

export async function pickImages(multiple: boolean): Promise<string[]> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    Alert.alert('Permission required', 'Please allow photo library access in settings to upload images.');
    return [];
  }
  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    allowsMultipleSelection: multiple,
    selectionLimit: multiple ? 10 : 1,
    quality: 0.8,
    legacy: Platform.OS === 'android',
  };
  let res: ImagePicker.ImagePickerResult;
  try {
    res = await ImagePicker.launchImageLibraryAsync(options);
  } catch {
    res = await ImagePicker.launchImageLibraryAsync({ ...options, legacy: true });
  }
  if (res.canceled) return [];
  return res.assets.map((a) => a.uri);
}

/**
 * Requests foreground location permission and returns current GPS coordinates.
 * Handles permission denial or disabled GPS sensor gracefully without throwing.
 */
export async function getCurrentGpsCoords(): Promise<{ latitude: number; longitude: number } | null> {
  try {
    const servicesEnabled = await Location.hasServicesEnabledAsync();
    if (!servicesEnabled) {
      Alert.alert('GPS is turned off', 'Please enable Location (GPS) in your device settings to use your current location.');
      return null;
    }

    const perm = await Location.requestForegroundPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Location permission needed', 'Allow location access to detect your current position on the map.');
      return null;
    }

    try {
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      return { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
    } catch {
      const last = await Location.getLastKnownPositionAsync();
      if (last) {
        return { latitude: last.coords.latitude, longitude: last.coords.longitude };
      }
      Alert.alert('Location unavailable', 'Could not lock onto your GPS signal. Try tapping on the map instead.');
      return null;
    }
  } catch {
    Alert.alert('Location unavailable', 'Could not read device GPS location.');
    return null;
  }
}
