// lib/deeplinks.ts
import { useEffect } from 'react';
import { Linking, Platform } from 'react-native';
import { useRouter } from 'expo-router';

export const useDeepLinkHandler = () => {
  const router = useRouter();

  useEffect(() => {
    // Handle initial URL when app is opened from a deep link
    const getInitialURL = async () => {
      try {
        const initialUrl = await Linking.getInitialURL();
        if (initialUrl) {
          handleDeepLink(initialUrl);
        }
      } catch (error) {
        console.error('Error getting initial URL:', error);
      }
    };

    // Handle deep link when app is already running
    const handleUrlEvent = (event: { url: string }) => {
      handleDeepLink(event.url);
    };

    const handleDeepLink = (url: string) => {
      try {
        const parsedUrl = new URL(url);
        
        if (parsedUrl.protocol === 'ridesplit:' && parsedUrl.hostname === 'ride') {
          const params = parsedUrl.searchParams;
          const rideId = params.get('id');
          
          if (rideId) {
            // Navigate to ride detail page
            router.push(`/ride/${rideId}`);
          }
        }
      } catch (error) {
        console.error('Error handling deep link:', error);
      }
    };

    // Set up listeners
    getInitialURL();
    const subscription = Linking.addEventListener('url', handleUrlEvent);

    // Cleanup
    return () => {
      subscription.remove();
    };
  }, [router]);
};

export const canOpenURL = async (url: string): Promise<boolean> => {
  try {
    return await Linking.canOpenURL(url);
  } catch (error) {
    console.error('Error checking if URL can be opened:', error);
    return false;
  }
};

export const openURL = async (url: string): Promise<void> => {
  try {
    const canOpen = await canOpenURL(url);
    if (canOpen) {
      await Linking.openURL(url);
    } else {
      console.warn('Cannot open URL:', url);
    }
  } catch (error) {
    console.error('Error opening URL:', error);
  }
};

// Open driving directions in a native maps app when possible, with safe fallbacks.
export const openDirections = async (origin: string, destination: string): Promise<boolean> => {
  try {
    const saddr = encodeURIComponent(origin);
    const daddr = encodeURIComponent(destination);
    const googleApp = `comgooglemaps://?saddr=${saddr}&daddr=${daddr}&directionsmode=driving`;
    const appleMaps = `http://maps.apple.com/?saddr=${saddr}&daddr=${daddr}&dirflg=d`;
    const googleWeb = `https://www.google.com/maps/dir/?api=1&origin=${saddr}&destination=${daddr}`;

    // Prefer Google app if available
    if (await Linking.canOpenURL(googleApp)) {
      await Linking.openURL(googleApp);
      return true;
    }
    // iOS: Apple Maps
    if (Platform.OS === 'ios' && await Linking.canOpenURL(appleMaps)) {
      await Linking.openURL(appleMaps);
      return true;
    }
    // Fallback to browser
    if (await Linking.canOpenURL(googleWeb)) {
      await Linking.openURL(googleWeb);
      return true;
    }
  } catch (e) {
    console.warn('openDirections failed', e);
  }
  return false;
};