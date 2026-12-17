import { Api } from './contract';
import { FALLBACK_CITIES } from '../data/locations';
import {
  Agent,
  AppNotification,
  ChatSummary,
  Message,
  Property,
  PropertyCategory,
  PropertyType,
  ListingType,
  SavedSearch,
  SearchFilters,
  User,
} from '../types';

const wait = (ms = 350) => new Promise<void>((r) => setTimeout(r, ms));
const img = (seed: string) => `https://picsum.photos/seed/${seed}/900/650`;
const uid = () => Math.random().toString(36).slice(2, 10);
const ago = (hours: number) => new Date(Date.now() - hours * 3600 * 1000).toISOString();

const ME: User = { id: 'me', name: 'Abdelaziz Yasser', email: 'abdelaziz@example.com', phone: '+201000000000' };
let currentUser: User = { ...ME };

const agents: Agent[] = [
  { id: 'a1', name: 'Ahmed Mohamed', phone: '+201001112223', avatar: 'https://i.pravatar.cc/150?img=12' },
  { id: 'a2', name: 'Sara El-Sayed', phone: '+201002223334', avatar: 'https://i.pravatar.cc/150?img=47' },
  { id: 'a3', name: 'Mostafa Ali', phone: '+201003334445' },
  { id: 'a4', name: 'Reem Hassan', phone: '+201004445556', avatar: 'https://i.pravatar.cc/150?img=32' },
  { id: 'a5', name: 'Omar Khaled', phone: '+201005556667' },
  { id: 'a6', name: 'Laila Ibrahim', phone: '+201006667778', avatar: 'https://i.pravatar.cc/150?img=5' },
];

function mk(
  id: string,
  title: string,
  type: PropertyType,
  listingType: ListingType,
  location: string,
  price: number,
  beds: number,
  baths: number,
  area: number,
  lat: number,
  lng: number,
  agentIdx: number,
  category: PropertyCategory = 'residential',
  amenities: string[] = ['Swimming Pool', 'Gym', 'Security', 'Parking', 'Garden', 'Elevator'],
): Property {
  return {
    id,
    title,
    type,
    listingType,
    category,
    location,
    price,
    beds,
    baths,
    area,
    description: `A modern and spacious ${type.toLowerCase()} in ${location}, featuring ${beds} bedroom${beds === 1 ? '' : 's'}, ${baths} bathroom${baths === 1 ? '' : 's'}, a large reception area, and a fully equipped kitchen. The compound offers great facilities including a swimming pool, gym, and 24/7 security.`,
    amenities,
    images: [1, 2, 3, 4].map((n) => img(`maskan-${id}-${n}`)),
    latitude: lat,
    longitude: lng,
    agent: agents[agentIdx],
    estimatedFairPrice: Math.round(price * (Number(id) % 3 === 0 ? 1.2 : Number(id) % 2 === 0 ? 0.82 : 0.98)),
    dealRating: Number(id) % 3 === 0 ? 'good' : Number(id) % 2 === 0 ? 'bad' : 'fair',
    createdAt: ago(Number(id) * 5),
  };
}

const properties: Property[] = [
  mk('1', 'Luxury Apartment', 'Apartment', 'sale', 'New Cairo', 7500000, 3, 2, 180, 30.03, 31.47, 0),
  mk('2', 'Modern Villa', 'Villa', 'rent', '6th of October', 35000, 4, 3, 350, 29.9285, 30.9188, 1),
  mk('3', 'Townhouse', 'Townhouse', 'sale', 'Sheikh Zayed', 5200000, 3, 3, 220, 30.0131, 30.974, 2),
  mk('4', 'Studio', 'Studio', 'rent', 'Maadi', 15000, 1, 1, 60, 29.9602, 31.2569, 3, 'residential', ['Security', 'Elevator']),
  mk('5', 'Penthouse with View', 'Penthouse', 'sale', 'Zamalek', 12500000, 4, 4, 300, 30.0626, 31.2197, 4),
  mk('6', 'Family Duplex', 'Duplex', 'sale', 'Heliopolis', 6100000, 4, 3, 240, 30.0911, 31.3225, 5, 'new_projects'),
  mk('7', 'Cozy Apartment', 'Apartment', 'rent', 'Nasr City', 18000, 2, 1, 110, 30.0561, 31.3301, 0, 'new_projects'),
  mk('8', 'Beach Chalet', 'Chalet', 'sale', 'New Cairo', 3900000, 2, 2, 130, 30.015, 31.5, 1),
  mk('9', 'Office Space', 'Apartment', 'rent', 'Mohandessin', 45000, 0, 2, 200, 30.0561, 31.2, 2, 'commercial', ['Security', 'Elevator', 'Parking']),
];

const saved = new Set<string>(['1', '2', '3', '4']);
const mine: Property[] = [{ ...properties[7], id: 'mine-1', title: 'My Chalet (demo listing)', agent: { id: 'me', name: ME.name, phone: ME.phone ?? '' } }];
let savedSearches: SavedSearch[] = [
  { id: 's1', label: 'Apartment · For Sale · Cairo', filters: { propertyType: 'Apartment', listingType: 'sale', query: 'Cairo' } },
];

const chats: ChatSummary[] = [
  { id: 'c1', peer: { id: 'a1', name: 'Ahmed Mohamed', subtitle: 'Agent', avatar: agents[0].avatar }, lastMessage: 'Hi! I can help you with this property...', updatedAt: ago(0.5), unread: 2, propertyId: '1' },
  { id: 'c2', peer: { id: 'a2', name: 'Sara El-Sayed', avatar: agents[1].avatar }, lastMessage: "Great! I'll send you more details soon.", updatedAt: ago(26), unread: 1 },
  { id: 'c3', peer: { id: 'a3', name: 'Mostafa Ali' }, lastMessage: 'Is the apartment still available?', updatedAt: ago(27), unread: 0 },
  { id: 'c4', peer: { id: 'a4', name: 'Reem Hassan', avatar: agents[3].avatar }, lastMessage: 'Thanks for your help!', updatedAt: ago(24 * 9), unread: 0 },
  { id: 'c5', peer: { id: 'a5', name: 'Omar Khaled' }, lastMessage: "You're welcome!", updatedAt: ago(24 * 10), unread: 0 },
  { id: 'c6', peer: { id: 'a6', name: 'Laila Ibrahim', avatar: agents[5].avatar }, lastMessage: 'Can you tell me more about the area?', updatedAt: ago(24 * 11), unread: 0 },
];

const messages: Record<string, Message[]> = {};
chats.forEach((c) => {
  messages[c.id] = [
    { id: uid(), chatId: c.id, senderId: 'me', text: 'Hello, I am interested in your property.', createdAt: ago(1) },
    { id: uid(), chatId: c.id, senderId: c.peer.id, text: c.lastMessage, createdAt: c.updatedAt },
  ];
});

const notifications: AppNotification[] = [
  { id: 'n1', title: 'Price drop', body: 'Luxury Apartment in New Cairo is now 7,500,000 EGP.', createdAt: ago(3) },
  { id: 'n2', title: 'New listing', body: '3 new villas match your saved search.', createdAt: ago(30) },
  { id: 'n3', title: 'Welcome to Maskan', body: 'Start exploring properties near you.', createdAt: ago(24 * 8) },
];

function withSaved(p: Property): Property {
  return { ...p, isSaved: saved.has(p.id) };
}

function applyFilters(list: Property[], f: SearchFilters): Property[] {
  const q = f.query?.split(',')[0].trim().toLowerCase();
  const searchAll = !q || q === 'cairo' || q === 'egypt';
  return list.filter((p) => {
    if (!searchAll && !`${p.title} ${p.location}`.toLowerCase().includes(q as string)) return false;
    if (f.listingType && p.listingType !== f.listingType) return false;
    if (f.propertyType && p.type !== f.propertyType) return false;
    if (f.category && p.category !== f.category) return false;
    if (f.minPrice !== undefined && p.price < f.minPrice) return false;
    if (f.maxPrice !== undefined && p.price > f.maxPrice) return false;
    if (f.bedrooms && p.beds < f.bedrooms) return false;
    return true;
  });
}

export const mockApi: Api = {
  login: async (email) => {
    await wait();
    const name = email.split('@')[0].replace(/[._-]+/g, ' ');
    currentUser = { ...ME, email, name: name ? name.replace(/\b\w/g, (c) => c.toUpperCase()) : ME.name };
    return { token: 'mock-token', user: currentUser };
  },
  register: async (name, email, password, confirmPassword) => {
    await wait();
    if (password !== confirmPassword) throw new Error('Passwords do not match');
    currentUser = { ...ME, name, email };
    return { token: 'mock-token', user: currentUser };
  },
  getMe: async () => currentUser,
  updateProfile: async ({ name, phone, avatarUri }) => {
    await wait();
    currentUser = { ...currentUser, name, phone, avatar: avatarUri ?? currentUser.avatar };
    return currentUser;
  },

  getFeatured: async () => {
    await wait();
    return properties.slice(0, 6).map(withSaved);
  },
  getProperties: async (filters) => {
    await wait(250);
    const all = applyFilters(properties, filters).map(withSaved);
    const page = Math.max(1, filters.page ?? 1);
    const pageSize = Math.max(1, filters.pageSize ?? 20);
    const start = (page - 1) * pageSize;
    return { items: all.slice(start, start + pageSize), total: all.length };
  },
  getProperty: async (id) => {
    await wait(200);
    const p = [...properties, ...mine].find((x) => x.id === id);
    if (!p) throw new Error('Property not found');
    return withSaved(p);
  },

  getSaved: async () => {
    await wait(200);
    return properties.filter((p) => saved.has(p.id)).map(withSaved);
  },
  toggleSave: async (id, save) => {
    if (save) saved.add(id);
    else saved.delete(id);
  },

  getMine: async () => {
    await wait(200);
    return mine.map(withSaved);
  },
  createListing: async (data, imageUris) => {
    await wait(600);
    const p: Property = {
      ...data,
      id: `mine-${uid()}`,
      images: imageUris.length ? imageUris : [img(`new-${uid()}`)],
      agent: { id: 'me', name: currentUser.name, phone: currentUser.phone ?? '' },
      category: 'residential',
      estimatedFairPrice: Math.round(data.price * 0.96),
      dealRating: 'fair',
      createdAt: new Date().toISOString(),
    };
    mine.unshift(p);
    return p;
  },
  updateListing: async (id, data, imageUris) => {
    await wait(450);
    const idx = mine.findIndex((x) => x.id === id);
    if (idx === -1) throw new Error('Listing not found');
    const updated: Property = {
      ...mine[idx],
      ...data,
      images: imageUris.length ? imageUris : mine[idx].images,
    };
    mine[idx] = updated;
    return withSaved(updated);
  },
  deleteListing: async (id) => {
    await wait(350);
    const idx = mine.findIndex((x) => x.id === id);
    if (idx !== -1) mine.splice(idx, 1);
  },
  estimatePrice: async (input) => {
    await wait(450);
    const baseRate = input.listingType === 'sale' ? 42000 : 280;
    const finishingMult = input.finishing === 'Core' ? 0.88 : input.finishing === 'Semi' ? 0.94 : input.finishing === 'Ultra Lux' ? 1.1 : 1.0;
    const amenityBonus = 1 + input.amenities.length * 0.02;
    const estimatedFairPrice = Math.round(input.area * baseRate * finishingMult * amenityBonus);
    const ratio = input.askingPrice > 0 ? input.askingPrice / estimatedFairPrice : 1;
    const dealRating = ratio < 0.85 ? 'good' : ratio > 1.15 ? 'bad' : 'fair';
    return {
      estimatedFairPrice,
      dealRating,
      pricePerSqm: Math.round(estimatedFairPrice / Math.max(1, input.area)),
      confidenceScore: 0.86,
    };
  },

  getSavedSearches: async () => {
    await wait(150);
    return [...savedSearches];
  },
  saveSearch: async (label, filters) => {
    await wait(150);
    const s: SavedSearch = { id: uid(), label, filters };
    savedSearches = [s, ...savedSearches];
    return s;
  },
  deleteSearch: async (id) => {
    savedSearches = savedSearches.filter((s) => s.id !== id);
  },

  getChats: async () => {
    await wait(200);
    return [...chats].sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt));
  },
  startChat: async (propertyId) => {
    await wait(200);
    const p = properties.find((x) => x.id === propertyId);
    const existing = chats.find((c) => c.propertyId === propertyId);
    if (existing) return existing;
    const agent = p?.agent ?? agents[0];
    const chat: ChatSummary = {
      id: `c-${uid()}`,
      peer: { id: agent.id, name: agent.name, subtitle: 'Agent', avatar: agent.avatar },
      lastMessage: '',
      updatedAt: new Date().toISOString(),
      unread: 0,
      propertyId,
    };
    chats.unshift(chat);
    messages[chat.id] = [];
    return chat;
  },
  getMessages: async (chatId) => {
    const chat = chats.find((c) => c.id === chatId);
    if (chat) chat.unread = 0;
    return [...(messages[chatId] ?? [])];
  },
  sendMessage: async (chatId, text) => {
    const msg: Message = { id: uid(), chatId, senderId: 'me', text, createdAt: new Date().toISOString() };
    (messages[chatId] ??= []).push(msg);
    const chat = chats.find((c) => c.id === chatId);
    if (chat) {
      chat.lastMessage = text;
      chat.updatedAt = msg.createdAt;
      const peerId = chat.peer.id;
      setTimeout(() => {
        const reply: Message = {
          id: uid(),
          chatId,
          senderId: peerId,
          text: 'Thanks for your message! I will get back to you shortly.',
          createdAt: new Date().toISOString(),
        };
        messages[chatId].push(reply);
        chat.lastMessage = reply.text;
        chat.updatedAt = reply.createdAt;
      }, 1500);
    }
    return msg;
  },

  getNotifications: async () => {
    await wait(150);
    return notifications;
  },
  markNotificationsRead: async () => {
    notifications.forEach((n) => {
      n.isRead = true;
    });
  },
  getLocations: async () => FALLBACK_CITIES,
};
