// components/ToastProvider.tsx
import React, { createContext, useContext, useState, useCallback } from 'react';
import { View, Text, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, shadows, spacing } from '../theme/colors';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  type: ToastType;
  text: string;
}

interface ToastContextType {
  showToast: (type: ToastType, text: string) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const insets = useSafeAreaInsets();

  const showToast = useCallback((type: ToastType, text: string) => {
    const id = Date.now().toString();
    const newToast = { id, type, text };
    
    setToasts(prev => [...prev, newToast]);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  }, []);

  const getToastColor = (type: ToastType) => {
    switch (type) {
      case 'success': return colors.success;
      case 'error': return colors.danger;
      case 'info': return colors.info;
      default: return colors.info;
    }
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      
      {/* Toast container */}
      <View
        pointerEvents="box-none"
        style={{
          position: 'absolute',
          top: insets.top + spacing.lg,
          left: spacing.md,
          right: spacing.md,
          zIndex: 1000,
        }}
      >
        {toasts.map((toast) => (
          <View
            key={toast.id}
            style={{
              backgroundColor: getToastColor(toast.type),
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.sm,
              borderRadius: radius.md,
              marginBottom: spacing.sm,
              ...shadows.light,
            }}
          >
            <Text
              style={{
                color: 'white',
                fontWeight: '600',
                textAlign: 'center',
              }}
            >
              {toast.text}
            </Text>
          </View>
        ))}
      </View>
    </ToastContext.Provider>
  );
}