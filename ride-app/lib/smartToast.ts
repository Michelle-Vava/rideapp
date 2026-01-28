// lib/smartToast.ts
import { create } from 'zustand';
import { router } from 'expo-router';
import { SmartToastData } from '../components/ui/SmartToast';

interface ToastStore {
  toast: SmartToastData | null;
  showToast: (toast: SmartToastData) => void;
  hideToast: () => void;
}

export const useToastStore = create<ToastStore>((set) => ({
  toast: null,
  showToast: (toast) => set({ toast }),
  hideToast: () => set({ toast: null }),
}));

// Convenience hook for using smart toasts with navigation
export const useSmartToast = () => {
  const { showToast, hideToast } = useToastStore();

  const showSuccessToast = (
    title: string, 
    message: string, 
    onAction?: () => void,
    actionLabel: string = 'View'
  ) => {
    showToast({
      type: 'success',
      title,
      message,
      duration: 4000,
      onAction,
      actionLabel: onAction ? actionLabel : undefined,
    });
  };

  const showErrorToast = (
    title: string, 
    message: string, 
    onAction?: () => void,
    actionLabel: string = 'Retry'
  ) => {
    showToast({
      type: 'error',
      title,
      message,
      duration: 5000,
      onAction,
      actionLabel: onAction ? actionLabel : undefined,
    });
  };

  const showInfoToast = (
    title: string, 
    message: string, 
    onAction?: () => void,
    actionLabel: string = 'View'
  ) => {
    showToast({
      type: 'info',
      title,
      message,
      duration: 4000,
      onAction,
      actionLabel: onAction ? actionLabel : undefined,
    });
  };

  const showNavigationToast = (
    title: string,
    message: string,
    navigationPath: string,
    actionLabel: string = 'View',
    type: 'success' | 'info' | 'warning' = 'success'
  ) => {
    showToast({
      type,
      title,
      message,
      duration: 5000,
      onAction: () => router.push(navigationPath as any),
      actionLabel,
    });
  };

  return {
    showSuccessToast,
    showErrorToast, 
    showInfoToast,
    showNavigationToast,
    hideToast,
  };
};