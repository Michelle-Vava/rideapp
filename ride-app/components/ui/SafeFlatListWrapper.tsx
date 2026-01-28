import React from 'react';
import { FlatList, FlatListProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { bottomContentPadding, bottomScrollIndicators } from '../../lib/ui';

type Props<T> = FlatListProps<T> & { extraBottom?: number };

export function SafeFlatListWrapper<T>({ contentContainerStyle, scrollIndicatorInsets, extraBottom = 16, ...rest }: Props<T>) {
  const insets = useSafeAreaInsets();
  return (
    <FlatList
      {...rest}
      contentContainerStyle={[{ paddingBottom: bottomContentPadding(insets, extraBottom) }, contentContainerStyle]}
      scrollIndicatorInsets={{ ...(scrollIndicatorInsets || {}), ...bottomScrollIndicators(insets) }}
    />
  );
}
