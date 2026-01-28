// components/wizard/WizardNavigation.tsx
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { stickyFooterPaddingBottom } from '../../lib/ui';
import { Button } from '../ui/Button';

interface WizardNavigationProps {
  onBack?: () => void;
  onNext?: () => void;
  onSkip?: () => void;
  nextLabel?: string;
  backLabel?: string;
  skipLabel?: string;
  nextDisabled?: boolean;
  loading?: boolean;
  isLastStep?: boolean;
}

export default function WizardNavigation({
  onBack,
  onNext,
  onSkip,
  nextLabel = "Next",
  backLabel = "Back",
  skipLabel = "Skip",
  nextDisabled = false,
  loading = false,
  isLastStep = false,
}: WizardNavigationProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[
      styles.container,
      { paddingBottom: stickyFooterPaddingBottom(insets, 16) }
    ]}>
      {/* Top row: Skip button (if available) */}
      {onSkip && (
        <View style={styles.skipRow}>
          <Button
            variant="ghost"
            label={skipLabel}
            onPress={onSkip}
            style={styles.skipButton}
          />
        </View>
      )}

      {/* Bottom row: Back and Next */}
      <View style={styles.navigationRow}>
        {onBack ? (
          <Button
            variant="outline"
            label={backLabel}
            onPress={onBack}
            style={styles.backButton}
            disabled={loading}
          />
        ) : (
          <View style={styles.backButton} />
        )}

        <Button
          variant="primary"
          label={isLastStep ? "Create Ride" : nextLabel}
          onPress={onNext}
          style={styles.nextButton}
          disabled={nextDisabled || loading}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingHorizontal: 24,
    paddingTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 60,
  },
  skipRow: {
    alignItems: 'flex-end',
    marginBottom: 16,
  },
  skipButton: {
    paddingHorizontal: 16,
  },
  navigationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  backButton: {
    flex: 1,
  },
  nextButton: {
    flex: 2,
  },
});