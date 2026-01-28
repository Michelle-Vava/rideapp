// utils/flows.ts
import { router } from 'expo-router';
import { useToastStore } from '../lib/smartToast';

export interface ToastFlowParams {
  text1: string;
  text2?: string;
  to: string;
  params?: Record<string, any>;
  delay?: number;
  type?: 'success' | 'error' | 'info';
}

// Overloads: object form OR positional form for convenience/back-compat
export function toastThenGo(args: ToastFlowParams): void;
export function toastThenGo(
  text1: string,
  text2: string,
  to: string,
  type?: 'success' | 'error' | 'info',
  params?: Record<string, any>,
  delay?: number
): void;
export function toastThenGo(
  arg1: ToastFlowParams | string,
  text2?: string,
  to?: string,
  type: 'success' | 'error' | 'info' = 'success',
  params?: Record<string, any>,
  delay = 1200
): void {
  let payload: ToastFlowParams;
  if (typeof arg1 === 'string') {
    // Positional form
    payload = {
      text1: arg1,
      text2,
      to: to as string,
      type,
      params,
      delay,
    };
  } else {
    // Object form
    payload = {
      delay: 1200,
      type: 'success',
      ...arg1,
    };
  }

  const toastType = payload.type ?? 'success';
  // Show toast via SmartToast store
  const { showToast } = useToastStore.getState();
  showToast({
    type: toastType,
    title: payload.text1,
    message: payload.text2 || '',
    duration: payload.delay ?? 1200,
    navigationPath: payload.to,
  });
  const navDelay = payload.delay ?? 1200;
  setTimeout(() => {
    if (payload.params) {
      router.push({ pathname: payload.to as any, params: payload.params });
    } else {
      router.push(payload.to as any);
    }
  }, navDelay);
}

// Alternative helpers reuse toastThenGo with forced type
export function errorToastThenGo(args: ToastFlowParams) {
  toastThenGo({ ...args, type: 'error' });
}

export function infoToastThenGo(args: ToastFlowParams) {
  toastThenGo({ ...args, type: 'info' });
}