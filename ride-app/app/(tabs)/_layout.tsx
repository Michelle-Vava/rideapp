import { Tabs } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomTabBar } from '../../components/BottomTabBar';
import { SmartToast } from '../../components/ui/SmartToast';
import { useToastStore } from '../../lib/smartToast';
import { GlobalErrorBoundary } from '../../components/ui/GlobalErrorBoundary';

export default function TabLayout() {
  const { toast, hideToast } = useToastStore();
  const insets = useSafeAreaInsets();

  return (
    <GlobalErrorBoundary>
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarHideOnKeyboard: true,
        }}
        tabBar={(props) => <BottomTabBar {...props} />}
      >
        {/* Keep index available but hidden to avoid legacy links; primary Home route is 'home' */}
        <Tabs.Screen name="index" options={{ href: null }} />
        <Tabs.Screen name="home" options={{ title: 'Home' }} />
        <Tabs.Screen name="trips" options={{ title: 'Trips' }} />
        <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
  <Tabs.Screen name="create/index" options={{ title: 'Create' }} />
        <Tabs.Screen 
          name="results" 
          options={{ 
            href: null,
            title: 'Results',
          }} 
        />
        <Tabs.Screen 
          name="ride/[id]" 
          options={{ 
            href: null, // Hide from tab bar
            title: 'Ride Details',
          }} 
        />
      </Tabs>
      {/* Bottom fade removed per user request */}
      
      <SmartToast toast={toast} onDismiss={hideToast} />
    </View>
    </GlobalErrorBoundary>
  );
}