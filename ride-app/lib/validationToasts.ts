// lib/validationToasts.ts
import { useToastStore } from './smartToast';

export interface ValidationResult {
  isValid: boolean;
  message?: string;
  field?: string;
}

export const validateRideRequest = (ride: any, currentUserId: string): ValidationResult => {
  if (!ride) {
    return { isValid: false, message: 'Ride not found' };
  }

  if (ride.driverId === currentUserId) {
    return { isValid: false, message: "You can't book your own ride" };
  }

  if (ride.passengers?.some((p: any) => p.id === currentUserId)) {
    return { isValid: false, message: 'You are already booked for this ride' };
  }

  if (ride.seatsLeft === 0) {
    return { isValid: false, message: 'No seats available for this ride' };
  }

  if (ride.status === 'cancelled') {
    return { isValid: false, message: 'This ride has been cancelled' };
  }

  if (ride.status === 'completed') {
    return { isValid: false, message: 'This ride has already completed' };
  }

  return { isValid: true };
};

export const validateSearchInput = (query: string): ValidationResult => {
  if (!query.trim()) {
    return { isValid: false, message: 'Please enter a destination to search' };
  }

  if (query.trim().length < 2) {
    return { isValid: false, message: 'Destination must be at least 2 characters' };
  }

  return { isValid: true };
};

export const validateProfileUpdate = (profile: any): ValidationResult => {
  if (!profile.name?.trim()) {
    return { isValid: false, message: 'Name is required', field: 'name' };
  }

  if (profile.name.trim().length < 2) {
    return { isValid: false, message: 'Name must be at least 2 characters', field: 'name' };
  }

  return { isValid: true };
};

// Updated to use smart toasts
export const showValidationAlert = (result: ValidationResult, onRetry?: () => void) => {
  if (!result.isValid && result.message) {
    const { showToast } = useToastStore.getState();
    showToast({
      type: 'error',
      title: 'Validation Error',
      message: result.message,
      duration: 5000,
      ...(onRetry ? { onAction: onRetry, actionLabel: 'Retry' } : {}),
    });
  }
};

// Smart success toast with optional navigation
export const showSuccessToast = (message: string, navigationPath?: string, actionLabel?: string) => {
  const { showToast } = useToastStore.getState();
  showToast({
    type: 'success',
    title: 'Success!',
    message,
    duration: 4000,
    ...(navigationPath ? { navigationPath, actionLabel: actionLabel || 'View' } : {}),
  });
};

// Smart warning toast
// Warning toast with optional confirm action
export const showWarningToast = (message: string, onConfirm?: () => void, actionLabel?: string) => {
  const { showToast } = useToastStore.getState();
  showToast({
    type: 'warning',
    title: 'Warning',
    message,
    duration: 4000,
    ...(onConfirm ? { onAction: onConfirm, actionLabel: actionLabel || 'Confirm' } : {}),
  });
};