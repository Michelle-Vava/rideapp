import React, { useEffect, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { MotiView } from 'moti';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../hooks/useTheme';
import { useToastStore } from '../../lib/smartToast';

type MapSnapshotProps = {
  uri?: string;
  height?: number;
  borderRadius?: number;
  // Controls how the placeholder looks when the static map can't load
  // - 'default': shows shimmer + small icon/text
  // - 'minimal': shimmer only, no icon/text
  // - 'none': plain surface block without shimmer
  placeholder?: 'default' | 'minimal' | 'none';
  // Force using a simple local image (no network requests)
  forceLocalPlaceholder?: boolean;
};

// Lightweight map snapshot with caching support via expo-image
export function MapSnapshot({ uri, height = 80, borderRadius = 12, placeholder = 'default', forceLocalPlaceholder = false }: MapSnapshotProps) {
  const [hadError, setHadError] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [sourceUri, setSourceUri] = useState<string | undefined>(uri);
  const [triedFallback, setTriedFallback] = useState(false);
  const { colors } = useTheme();
  const showToast = useToastStore.getState()?.showToast;

  // expo-image automatically caches; explicit prefetch is optional
  useEffect(() => {
    // Reset error/loading when URI changes
    setHadError(false);
    setLoaded(false);
    setSourceUri(uri);
    setTriedFallback(false);
  }, [uri]);

  const Placeholder = (() => {
    const commonStyle = {
      height,
      borderRadius,
      overflow: 'hidden' as const,
      backgroundColor: colors.surface,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      borderWidth: 1,
      borderColor: colors.border,
    };
    const shimmer = (
      <MotiView
        from={{ opacity: 0.5 }}
        animate={{ opacity: 1 }}
        transition={{ type: 'timing', duration: 900, loop: true }}
        style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: colors.border }}
      />
    );

    if (placeholder === 'none') {
      return <View style={commonStyle} />;
    }

    if (placeholder === 'minimal') {
      return (
        <Pressable
          onPress={() => { setHadError(false); setLoaded(false); }}
          style={commonStyle}
          accessibilityRole="button"
          accessibilityLabel="Map preview placeholder"
        >
          {shimmer}
        </Pressable>
      );
    }

    // default
    return (
      <Pressable
        onPress={() => {
          setHadError(false);
          setLoaded(false);
          if (!uri && showToast) {
            showToast({ type: 'info', title: 'Map preview', message: 'Using a default placeholder for this route.', duration: 2000 });
          }
        }}
        style={commonStyle}
        accessibilityRole="button"
        accessibilityLabel="Map preview placeholder"
      >
        {shimmer}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Ionicons name="map" size={14} color={colors.textSecondary} />
          <Text style={{ color: colors.textSecondary, fontWeight: '700' }}>Map preview unavailable</Text>
        </View>
      </Pressable>
    );
  })();

  if (forceLocalPlaceholder || !sourceUri || hadError) {
    // Fallback placeholder if no URI provided or load failed
    // Prefer a built-in graphic that never fails
    return (
      <View style={{ height, borderRadius, overflow: 'hidden', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}>
        <Image
          source={require('../../assets/images/map-placeholder.svg')}
          style={{ width: '100%', height: '100%' }}
          contentFit="cover"
          accessibilityLabel="Map placeholder"
        />
      </View>
    );
  }

  return (
    <View style={{ height, borderRadius, overflow: 'hidden' }}>
      {!loaded && (
        <MotiView
          from={{ opacity: 0.3 }}
          animate={{ opacity: 0.75 }}
          transition={{ type: 'timing', duration: 900, loop: true }}
          style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: colors.border }}
        />
      )}
      <Image
        source={{
          uri: sourceUri,
          headers: {
            // Some static map providers block requests without a UA; set a generic one
            'User-Agent': 'RideSplit/1.0 (+https://example.com)'
          },
        }}
        style={{ height: '100%', width: '100%', borderRadius }}
        contentFit="cover"
        transition={200}
        cachePolicy="memory-disk"
        onLoad={() => setLoaded(true)}
        onError={(e) => {
          // First try swapping to a known fallback host if primary OSM static server is unreachable
          const primaryHost = 'staticmap.openstreetmap.de';
          const fallbackHost = 'staticmap.osmsurround.org';
          if (!triedFallback && typeof sourceUri === 'string' && sourceUri.includes(primaryHost)) {
            const alt = sourceUri.replace(primaryHost, fallbackHost);
            setTriedFallback(true);
            setLoaded(false);
            setHadError(false);
            setSourceUri(alt);
            return;
          }
          setHadError(true);
          if (showToast) {
            showToast({ type: 'warning', title: 'Map preview unavailable', message: 'Using a placeholder instead.', duration: 2000 });
          }
          try { if (__DEV__) console.debug('[MapSnapshot] image load error', e); } catch {}
        }}
        accessibilityLabel={loaded ? 'Route map preview' : 'Loading map preview'}
        accessible
      />
    </View>
  );
}
