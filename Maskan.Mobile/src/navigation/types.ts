import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { NavigatorScreenParams } from '@react-navigation/native';
import { Property, SearchFilters } from '../types';

export type TabParamList = {
  Home: undefined;
  Explore: undefined;
  Saved: undefined;
  Messages: undefined;
  More: undefined;
};

export type RootStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  Results: { filters: SearchFilters; title?: string };
  PropertyDetails: { id: string };
  Map: { filters?: SearchFilters; focusId?: string; focusCoords?: { latitude: number; longitude: number } } | undefined;
  Chat: { chatId: string; title: string };
  MyListings: undefined;
  AddListing: { property?: Property } | undefined;
  Valuation: undefined;
  EditProfile: undefined;
};

export const useNav = () => useNavigation<NativeStackNavigationProp<RootStackParamList>>();
