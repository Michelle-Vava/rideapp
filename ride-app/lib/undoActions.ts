// lib/undoActions.ts
// Consolidated to use SmartToast instead of Alert-based prompts.
import { useToastStore } from './smartToast';

export interface UndoAction {
  type: 'CANCEL_RIDE' | 'DELETE_ROUTE' | 'CANCEL_REQUEST' | 'RESET_DATA';
  label: string;
  data?: any;
  undoFn: () => void;
}

/**
 * Show an undo SmartToast for a given action. Preserves the old API signature
 * but renders a non-blocking toast with a countdown and an Undo button.
 */
export const showUndoToast = (
  action: UndoAction,
  duration = 5000
) => {
  const { showToast } = useToastStore.getState();
  showToast({
    type: 'info',
    title: action.label,
    message: '',
    duration,
    actionLabel: 'Undo',
    onAction: () => {
      try { action.undoFn(); } catch {}
    },
    showProgress: true,
  });
};