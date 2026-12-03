export const USE_MOCK = false;
export const SERVER_IP = '10.0.2.2';
export const SERVER_PORT = 5022;
export const POLL_INTERVAL_MS = 4000;

export const API_ORIGIN = process.env.EXPO_PUBLIC_API_URL || `http://${SERVER_IP}:${SERVER_PORT}`;
export const BASE_URL = `${API_ORIGIN}/api`;
