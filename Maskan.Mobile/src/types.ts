export type ListingType = 'sale' | 'rent';
export type PropertyType =
  | 'Apartment'
  | 'Villa'
  | 'Townhouse'
  | 'Duplex'
  | 'Chalet'
  | 'Penthouse'
  | 'Studio';

export const PROPERTY_TYPES: PropertyType[] = [
  'Apartment',
  'Villa',
  'Townhouse',
  'Duplex',
  'Chalet',
  'Penthouse',
  'Studio',
];

export const AMENITIES = ['Swimming Pool', 'Gym', 'Security', 'Parking', 'Garden', 'Elevator'];

export type PropertyCategory = 'residential' | 'new_projects' | 'commercial';

export interface Agent {
  id: string;
  name: string;
  phone: string;
  avatar?: string;
}

export type DealRating = 'good' | 'fair' | 'bad';
export type FinishingType = 'Core' | 'Semi' | 'Lux' | 'Ultra Lux';
export const FINISHING_OPTIONS: FinishingType[] = ['Core', 'Semi', 'Lux', 'Ultra Lux'];

export interface DistrictOption {
  id: number;
  nameEn: string;
  nameAr?: string;
}

export interface CityOption {
  id: number;
  nameEn: string;
  nameAr?: string;
  districts: DistrictOption[];
}

export interface Property {
  id: string;
  title: string;
  type: PropertyType;
  listingType: ListingType;
  category?: PropertyCategory;
  location: string;
  price: number;
  beds: number;
  baths: number;
  area: number;
  finishing?: FinishingType;
  description: string;
  amenities: string[];
  images: string[];
  latitude: number;
  longitude: number;
  agent: Agent;
  isSaved?: boolean;
  estimatedFairPrice?: number;
  dealRating?: DealRating;
  createdAt?: string;
}

export interface ValuationRequest {
  city: string;
  district: string;
  propertyType: PropertyType;
  listingType: ListingType;
  area: number;
  bedrooms: number;
  bathrooms: number;
  finishing: FinishingType;
  askingPrice: number;
  amenities: string[];
}

export interface ValuationResult {
  estimatedFairPrice: number;
  dealRating: DealRating;
  pricePerSqm: number;
  confidenceScore: number;
}

export interface NewListing {
  title: string;
  type: PropertyType;
  listingType: ListingType;
  category?: PropertyCategory;
  location: string;
  price: number;
  beds: number;
  baths: number;
  area: number;
  finishing?: FinishingType;
  districtId?: number;
  description: string;
  amenities: string[];
  latitude: number;
  longitude: number;
}

export interface SearchFilters {
  query?: string;
  listingType?: ListingType;
  propertyType?: PropertyType;
  category?: PropertyCategory;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  page?: number;
  pageSize?: number;
}

export interface PropertyPage {
  items: Property[];
  total: number;
}

export interface SavedSearch {
  id: string;
  label: string;
  filters: SearchFilters;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
}

export interface AuthResult {
  token: string;
  user: User;
}

export interface ChatSummary {
  id: string;
  peer: { id: string; name: string; avatar?: string; subtitle?: string };
  lastMessage: string;
  updatedAt: string;
  unread: number;
  propertyId?: string;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  isRead?: boolean;
  createdAt: string;
}
