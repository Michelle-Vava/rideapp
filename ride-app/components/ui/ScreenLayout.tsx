import React, { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, ScrollViewProps, StyleProp, ViewStyle } from 'react-native';
import type { RefreshControlProps } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { bottomContentPadding, bottomScrollIndicators } from '../../lib/ui';
import { useTheme } from '../../hooks/useTheme';

type ScreenLayoutProps = PropsWithChildren<{
  refreshControl?: React.ReactElement<RefreshControlProps>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  scrollProps?: Omit<ScrollViewProps, 'contentContainerStyle' | 'refreshControl'>;
  /**
   * Optional fixed header rendered above the scroll area.
   * Use this to keep AppHeader (and similar) pinned and avoid visual jumps when scrolling.
   */
  header?: React.ReactNode;
}>;

export default function ScreenLayout({ children, refreshControl, contentContainerStyle, scrollProps, header }: ScreenLayoutProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      {/* When provided, render a fixed header here so it does not scroll */}
      {header}
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={[{ paddingBottom: bottomContentPadding(insets, 16) }, contentContainerStyle]}
          showsVerticalScrollIndicator={false}
          scrollIndicatorInsets={bottomScrollIndicators(insets)}
          refreshControl={refreshControl}
          {...(scrollProps || {})}
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
