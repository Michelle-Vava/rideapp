import React from 'react';
import { View } from 'react-native';
import { MotiView } from 'moti';

type Props = {
  children?: React.ReactNode;
  spacing?: number;
  style?: any;
};

// Simple vertical stack to keep banners comfortably spaced
export function StackedBanners({ children, spacing = 8, style }: Props) {
  const kids = React.Children.toArray(children).filter(Boolean);
  if (kids.length === 0) return null;
  return (
    <View style={[{ paddingHorizontal: 16, marginTop: 8 }, style]}>
      {kids.map((child, idx) => (
        <MotiView
          key={idx}
          from={{ opacity: 0, translateY: 6 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 220, delay: idx * 40 }}
          style={{
            marginBottom: idx === kids.length - 1 ? 0 : spacing,
            // gentle depth without overpowering the banner's own style
            shadowColor: '#000',
            shadowOpacity: 0.07,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 3 },
            elevation: 3,
          }}
        >
          {child}
        </MotiView>
      ))}
    </View>
  );
}

export default StackedBanners;
