// components/ui/SmartToast.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MotiView } from 'moti';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../hooks/useTheme';
import { router } from 'expo-router';

export type ToastType = 'success' | 'warning' | 'error' | 'info';

export interface SmartToastData {
  type: ToastType;
  title: string;
  message: string;
  duration?: number;
  navigationPath?: string;
  actionLabel?: string;
  onAction?: () => void;
  showProgress?: boolean;
}

interface SmartToastProps {
  toast: SmartToastData | null;
  onDismiss: () => void;
}

const { width } = Dimensions.get('window');

export function SmartToast({ toast, onDismiss }: SmartToastProps) {
  const { colors } = useTheme();
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    if (!toast) return;

    const duration = toast.duration || 5000;
    let startTime = Date.now();
    
    const updateProgress = () => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, duration - elapsed);
      const progressPercent = (remaining / duration) * 100;
      
      setProgress(progressPercent);
      
      if (remaining > 0) {
        requestAnimationFrame(updateProgress);
      } else {
        handleDismiss();
      }
    };

    if (toast.showProgress) {
      updateProgress();
    } else {
      const timer = setTimeout(handleDismiss, duration);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleDismiss = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onDismiss();
  };

  const handleAction = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    if (toast?.onAction) {
      toast.onAction();
    } else if (toast?.navigationPath) {
      router.push(toast.navigationPath);
    }
    
    onDismiss();
  };

  const getToastConfig = (type: ToastType) => {
    switch (type) {
      case 'success':
        return {
          backgroundColor: colors.success,
          icon: 'checkmark-circle' as const,
          iconColor: '#FFFFFF',
        };
      case 'warning':
        return {
          backgroundColor: colors.warning,
          icon: 'warning' as const,
          iconColor: '#FFFFFF',
        };
      case 'error':
        return {
          backgroundColor: colors.danger,
          icon: 'close-circle' as const,
          iconColor: '#FFFFFF',
        };
      case 'info':
        return {
          backgroundColor: colors.primary,
          icon: 'information-circle' as const,
          iconColor: '#FFFFFF',
        };
    }
  };

  if (!toast) return null;

  const config = getToastConfig(toast.type);

  return (
    <MotiView
      from={{ opacity: 0, translateY: -100, scale: 0.9 }}
      animate={{ opacity: 1, translateY: 0, scale: 1 }}
      exit={{ opacity: 0, translateY: -100, scale: 0.9 }}
      transition={{ type: 'spring', damping: 20, stiffness: 150 }}
      style={[styles.container]}
    >
      <View style={[styles.toast, { backgroundColor: config.backgroundColor }]}>
        {/* Progress Bar */}
        {toast.showProgress && (
          <View style={styles.progressContainer}>
            <MotiView
              animate={{ width: `${progress}%` }}
              transition={{ type: 'timing', duration: 100 }}
              style={[styles.progressBar, { backgroundColor: 'rgba(255, 255, 255, 0.3)' }]}
            />
          </View>
        )}

        <View style={styles.content}>
          <View style={styles.iconContainer}>
            <Ionicons name={config.icon} size={24} color={config.iconColor} />
          </View>
          
          <View style={styles.textContainer}>
            <Text style={styles.title}>{toast.title}</Text>
            <Text style={styles.message}>{toast.message}</Text>
          </View>

          {(toast.actionLabel || toast.navigationPath) && (
            <Pressable
              onPress={handleAction}
              style={styles.actionButton}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel={toast.actionLabel || 'Navigate'}
            >
              <Text style={styles.actionText}>
                {toast.actionLabel || 'View'}
              </Text>
              <Ionicons name="chevron-forward" size={16} color="#FFFFFF" />
            </Pressable>
          )}

          <Pressable
            onPress={handleDismiss}
            style={styles.closeButton}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Close notification"
          >
            <Ionicons name="close" size={20} color="rgba(255, 255, 255, 0.8)" />
          </Pressable>
        </View>
      </View>
    </MotiView>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 84, // sits above the tab bar; adjusted via helpers in providers if needed
    left: 16,
    right: 16,
    zIndex: 9999,
  },
  toast: {
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 12,
    overflow: 'hidden',
  },
  progressContainer: {
    height: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  progressBar: {
    height: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  iconContainer: {
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  message: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 18,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    marginRight: 8,
    gap: 4,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
});