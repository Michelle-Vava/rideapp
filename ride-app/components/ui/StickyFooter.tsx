import React from 'react';
import { View, ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { stickyFooterPaddingBottom } from '../../lib/ui';

interface StickyFooterProps extends ViewProps {
  elevated?: boolean; // adds subtle shadow
}

export const StickyFooter: React.FC<StickyFooterProps> = ({ children, elevated = true, style, ...rest }) => {
  const insets = useSafeAreaInsets();
  return (
    <View
      {...rest}
      style={[
        {
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: stickyFooterPaddingBottom(insets, 8),
          zIndex: 50,
        },
        elevated && {
          shadowColor: '#000',
          shadowOpacity: 0.08,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 6 },
          elevation: 6,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};
