import {
  AppNotification,
  AuthResult,
  ChatSummary,
  CityOption,
  Message,
  NewListing,
  Property,
  PropertyPage,
  SavedSearch,
  SearchFilters,
  User,
  ValuationRequest,
  ValuationResult,
} from '../types';

export interface Api {
  login(email: string, password: string): Promise<AuthResult>;
  register(name: string, email: string, password: string, confirmPassword: string): Promise<AuthResult>;
  getMe(): Promise<User>;
  updateProfile(data: { name: string; phone?: string; avatarUri?: string }): Promise<User>;

  getFeatured(): Promise<Property[]>;
  getProperties(filters: SearchFilters): Promise<PropertyPage>;
  getProperty(id: string): Promise<Property>;

  getSaved(): Promise<Property[]>;
  toggleSave(id: string, save: boolean): Promise<void>;

  getMine(): Promise<Property[]>;
  createListing(data: NewListing, imageUris: string[]): Promise<Property>;
  updateListing(id: string, data: NewListing, imageUris: string[]): Promise<Property>;
  deleteListing(id: string): Promise<void>;

  estimatePrice(input: ValuationRequest): Promise<ValuationResult>;

  getSavedSearches(): Promise<SavedSearch[]>;
  saveSearch(label: string, filters: SearchFilters): Promise<SavedSearch>;
  deleteSearch(id: string): Promise<void>;

  getChats(): Promise<ChatSummary[]>;
  startChat(propertyId: string): Promise<ChatSummary>;
  getMessages(chatId: string): Promise<Message[]>;
  sendMessage(chatId: string, text: string): Promise<Message>;

  getNotifications(): Promise<AppNotification[]>;
  markNotificationsRead(): Promise<void>;
  getLocations(): Promise<CityOption[]>;
}
