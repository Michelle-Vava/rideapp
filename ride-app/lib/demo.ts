import { useProfileStore } from './store';

export function useBetaSwitcher() {
  const { profile, updateProfile } = useProfileStore();
  
  const switchToDriver = () => {
    updateProfile({
      user: {
        id: 'user-2',
        name: 'Beta Driver',
        rating: 4.9,
        isVerified: true,
        avatar: '🚗',
      }
    });
  };
  
  const switchToPassenger = () => {
    updateProfile({
      user: {
        id: 'user-1',
        name: 'Beta Passenger',
        rating: 4.8,
        isVerified: true,
        avatar: '👤',
      }
    });
  };
  
  const isDriver = profile.user.id === 'user-2';
  
  return {
    isDriver,
    switchToDriver,
    switchToPassenger,
    currentUser: profile.user,
  };
}