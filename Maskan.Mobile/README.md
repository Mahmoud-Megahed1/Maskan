# Maskan

React Native (Expo + TypeScript) real-estate app. The backend (Express) is built separately; this app is ready to connect to it.

## Run on the Android emulator

```bash
npm install
npx expo start --android      # or: npm run android
```

It runs with mock data by default, so you can use every screen without a backend (any email/password logs in).

## Connect to the real backend

Edit **`src/config.ts`**, the only file you need to touch:

```ts
export const USE_MOCK = false;       // switch from mock data to the real API
export const SERVER_IP = '10.0.2.2'; // Android emulator -> your PC. Real phone -> your PC's LAN IP
export const SERVER_PORT = 3000;
```

The backend must follow [API_CONTRACT.md](./API_CONTRACT.md). All network calls live in `src/api/real.ts`.

## Google Maps (Android)

Put your key in `app.json` -> `expo.android.config.googleMaps.apiKey`. Without a key the map screen shows a blank grid on a development build.
Expo Go uses its own key, so the map works there without one.

## Structure

```
App.tsx                  entry, providers
src/config.ts            USE_MOCK, SERVER_IP, SERVER_PORT
src/api/                 contract.ts (interface), real.ts (axios), mock.ts (demo data)
src/store/auth.ts        token + user (zustand, saved in SecureStore)
src/navigation/          stack + bottom tabs
src/screens/             Welcome, Login, Register, Home, Explore, Results, PropertyDetails,
                         Saved, Map, Messages, Chat, Profile, EditProfile, MyListings, AddListing
src/components/          shared UI
```
