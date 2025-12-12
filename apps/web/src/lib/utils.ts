import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getApiUrl() {
  return import.meta.env.VITE_API_URL || 'http://localhost:3001';
}

export function getWsUrl() {
  return import.meta.env.VITE_WS_URL || 'ws://localhost:3001/ws';
}
