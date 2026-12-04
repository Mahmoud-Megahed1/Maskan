import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { queryClient } from '../queryClient';
import { User } from '../types';

const TOKEN_KEY = 'maskan_token';
const USER_KEY = 'maskan_user';

interface AuthState {
  token: string | null;
  user: User | null;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setSession: (token: string, user: User) => Promise<void>;
  setUser: (user: User) => Promise<void>;
  logout: () => Promise<void>;
}

let loggingOut = false;

export const useAuth = create<AuthState>((set) => ({
  token: null,
  user: null,
  hydrated: false,

  hydrate: async () => {
    try {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);
      const rawUser = await SecureStore.getItemAsync(USER_KEY);
      const parsedUser = rawUser ? (JSON.parse(rawUser) as User) : null;
      if (token && parsedUser?.id) {
        set({ token, user: parsedUser, hydrated: true });
      } else {
        await SecureStore.deleteItemAsync(TOKEN_KEY);
        await SecureStore.deleteItemAsync(USER_KEY);
        set({ token: null, user: null, hydrated: true });
      }
    } catch {
      try {
        await SecureStore.deleteItemAsync(TOKEN_KEY);
        await SecureStore.deleteItemAsync(USER_KEY);
      } catch {
      }
      set({ token: null, user: null, hydrated: true });
    }
  },

  setSession: async (token, user) => {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
    set({ token, user });
  },

  setUser: async (user) => {
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
    set({ user });
  },

  logout: async () => {
    if (loggingOut) return;
    loggingOut = true;
    try {
      await queryClient.cancelQueries();
      queryClient.clear();
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      await SecureStore.deleteItemAsync(USER_KEY);
    } catch {
    } finally {
      loggingOut = false;
    }
    set({ token: null, user: null });
  },
}));
