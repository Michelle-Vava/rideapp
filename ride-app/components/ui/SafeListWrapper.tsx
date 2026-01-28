import React from 'react';
import { ScrollView, ScrollViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { bottomContentPadding, bottomScrollIndicators } from '../../lib/ui';

type Props = ScrollViewProps & { extraBottom?: number };

export function SafeListWrapper({ children, contentContainerStyle, scrollIndicatorInsets, extraBottom = 16, ...rest }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      showsVerticalScrollIndicator={rest.showsVerticalScrollIndicator ?? true}
      contentContainerStyle={[{ paddingBottom: bottomContentPadding(insets, extraBottom) }, contentContainerStyle]}
      scrollIndicatorInsets={{ ...(scrollIndicatorInsets || {}), ...bottomScrollIndicators(insets) }}
      {...rest}
    >
      {children}
    </ScrollView>
  );
}
