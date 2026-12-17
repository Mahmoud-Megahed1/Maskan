import axios from 'axios';
import { API_ORIGIN, BASE_URL } from '../config';
import { useAuth } from '../store/auth';
import { Agent, ChatSummary, CityOption, Property, User } from '../types';
import { FALLBACK_CITIES, mergeLocationsWithFallback } from '../data/locations';
import { Api } from './contract';

export const http = axios.create({ baseURL: BASE_URL, timeout: 45000 });

http.interceptors.request.use((cfg) => {
  const token = useAuth.getState().token;
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

http.interceptors.response.use(
  (r) => r,
  (err) => {
    if (axios.isAxiosError(err) && err.response?.status === 401 && useAuth.getState().token) {
      void useAuth.getState().logout();
    }
    return Promise.reject(err);
  },
);

export function errorMessage(e: unknown): string {
  if (axios.isAxiosError(e)) {
    const data = e.response?.data as { message?: string; errors?: Record<string, string[]>; title?: string } | undefined;
    if (data?.message) return data.message;
    const firstFieldError = data?.errors ? Object.values(data.errors).flat()[0] : undefined;
    if (firstFieldError) return firstFieldError;
    if (data?.title) return data.title;
    if (!e.response) return `Cannot reach the server (${API_ORIGIN}). Check SERVER_IP in src/config.ts.`;
    return e.message;
  }
  return e instanceof Error ? e.message : 'Something went wrong';
}

const abs = (u?: string) => (!u ? u : u.startsWith('http') ? u : `${API_ORIGIN}${u.startsWith('/') ? '' : '/'}${u}`);
const normAgent = (a: Agent): Agent => ({ ...a, avatar: abs(a.avatar) });
const normUser = (u: User): User => ({ ...u, avatar: abs(u.avatar) });
const norm = (p: Property): Property => ({ ...p, images: (p.images ?? []).map((i) => abs(i) as string), agent: normAgent(p.agent) });
const normChat = (c: ChatSummary): ChatSummary => ({ ...c, peer: { ...c.peer, avatar: abs(c.peer.avatar) } });

const ALLOWED_IMAGE_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp']);

const filePart = (uri: string, fallbackName: string) => {
  const rawName = uri.split('/').pop() || fallbackName;
  const rawExt = rawName.includes('.') ? rawName.split('.').pop()?.toLowerCase() : undefined;
  const ext = rawExt && ALLOWED_IMAGE_EXTS.has(rawExt) ? rawExt : 'jpg';
  const baseName = rawName.includes('.') ? rawName.slice(0, rawName.lastIndexOf('.')) : rawName;
  const name = `${baseName || 'upload'}.${ext}`;
  const type = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
  return { uri, name, type } as unknown as Blob;
};

const buildListingForm = (data: Parameters<Api['createListing']>[0], imageUris: string[], includeKeepImages = false) => {
  const form = new FormData();
  form.append('title', data.title);
  form.append('type', data.type);
  form.append('listingType', data.listingType);
  if (data.category) form.append('category', data.category);
  if (data.finishing) form.append('finishing', data.finishing);
  if (data.districtId && data.districtId > 0) form.append('districtId', String(data.districtId));
  form.append('location', data.location);
  form.append('price', String(data.price));
  form.append('beds', String(data.beds));
  form.append('baths', String(data.baths));
  form.append('area', String(data.area));
  form.append('description', data.description);
  form.append('latitude', String(data.latitude));
  form.append('longitude', String(data.longitude));
  form.append('amenities', JSON.stringify(data.amenities));
  if (includeKeepImages) {
    const kept = imageUris
      .filter((uri) => uri.startsWith('http') || uri.startsWith('/'))
      .map((uri) => (uri.startsWith(API_ORIGIN) ? uri.slice(API_ORIGIN.length) : uri));
    form.append('keepImages', JSON.stringify(kept));
  }
  imageUris
    .filter((uri) => !uri.startsWith('http') && !uri.startsWith('/'))
    .forEach((uri, i) => form.append('images', filePart(uri, `image${i}.jpg`)));
  return form;
};

export const realApi: Api = {
  login: async (email, password) => {
    const res = (await http.post('/auth/login', { email, password })).data;
    return { token: res.token, user: normUser(res.user) };
  },
  register: async (name, email, password, confirmPassword) => {
    const res = (await http.post('/auth/register', { name, email, password, confirmPassword })).data;
    return { token: res.token, user: normUser(res.user) };
  },
  getMe: async () => normUser((await http.get('/auth/me')).data),

  updateProfile: async ({ name, phone, avatarUri }) => {
    const form = new FormData();
    form.append('name', name);
    if (phone !== undefined) form.append('phone', phone);
    if (avatarUri) form.append('avatar', filePart(avatarUri, 'avatar.jpg'));
    const user = (await http.put('/users/me', form, { headers: { 'Content-Type': 'multipart/form-data' } })).data;
    return normUser(user);
  },

  getFeatured: async () => ((await http.get('/properties/featured')).data as Property[]).map(norm),
  getProperties: async (filters) => {
    const { data } = await http.get('/properties', { params: filters });
    return { items: (data.items as Property[]).map(norm), total: data.total };
  },
  getProperty: async (id) => norm((await http.get(`/properties/${id}`)).data),

  getSaved: async () => ((await http.get('/favorites')).data as Property[]).map(norm),
  toggleSave: async (id, save) => {
    if (save) await http.put(`/favorites/${id}`);
    else await http.delete(`/favorites/${id}`);
  },

  getMine: async () => ((await http.get('/properties/mine')).data as Property[]).map(norm),
  createListing: async (data, imageUris) => {
    const res = await http.post('/properties', buildListingForm(data, imageUris), {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return norm(res.data);
  },
  updateListing: async (id, data, imageUris) => {
    const res = await http.put(`/properties/${id}`, buildListingForm(data, imageUris, true), {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return norm(res.data);
  },
  deleteListing: async (id) => {
    await http.delete(`/properties/${id}`);
  },
  estimatePrice: async (input) => (await http.post('/valuation/predict', input)).data,

  getSavedSearches: async () => (await http.get('/saved-searches')).data,
  saveSearch: async (label, filters) => (await http.post('/saved-searches', { label, filters })).data,
  deleteSearch: async (id) => {
    await http.delete(`/saved-searches/${id}`);
  },

  getChats: async () => ((await http.get('/chats')).data as ChatSummary[]).map(normChat),
  startChat: async (propertyId) => normChat((await http.post('/chats', { propertyId })).data),
  getMessages: async (chatId) => (await http.get(`/chats/${chatId}/messages`)).data,
  sendMessage: async (chatId, text) => (await http.post(`/chats/${chatId}/messages`, { text })).data,

  getNotifications: async () => (await http.get('/notifications')).data,
  markNotificationsRead: async () => {
    await http.put('/notifications/read-all');
  },
  getLocations: async (): Promise<CityOption[]> => {
    try {
      const res = await http.get('/locations');
      if (Array.isArray(res.data) && res.data.length > 0) {
        return mergeLocationsWithFallback(res.data as CityOption[]);
      }
    } catch {
      // Fallback gracefully if the hosted backend has not deployed /api/locations yet.
    }
    return FALLBACK_CITIES;
  },
};
