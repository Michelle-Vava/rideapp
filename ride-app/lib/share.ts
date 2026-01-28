// lib/share.ts
import * as Sharing from 'expo-sharing';
import * as Clipboard from 'expo-clipboard';
import { useToastStore } from './smartToast';

export interface ShareRideData {
  id: string;
  origin: string;
  destination: string;
  dateISO: string;
  price: number;
  seatsLeft: number;
}

export const generateRideUrl = (ride: ShareRideData): string => {
  const baseUrl = 'ridesplit://ride';
  const params = new URLSearchParams({
    id: ride.id,
    origin: ride.origin,
    destination: ride.destination,
    date: ride.dateISO,
    price: ride.price.toString(),
    seats: ride.seatsLeft.toString(),
  });
  
  return `${baseUrl}?${params.toString()}`;
};

export const generateShareMessage = (ride: ShareRideData): string => {
  const date = new Date(ride.dateISO);
  const formattedDate = date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short', 
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
  
  return `🚗 Join my ride from ${ride.origin} to ${ride.destination}!

📅 ${formattedDate}
💰 $${ride.price}/seat
🪑 ${ride.seatsLeft} seats available

Book now: ${generateRideUrl(ride)}

#RideSplit #Carpooling`;
};

export const shareRide = async (ride: ShareRideData) => {
  try {
    const message = generateShareMessage(ride);
    
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync('', {
        mimeType: 'text/plain',
        dialogTitle: 'Share this ride',
        UTI: 'public.text',
      });
    } else {
      // Fallback to clipboard
      await copyRideToClipboard(ride);
    }
  } catch (error) {
    console.error('Error sharing ride:', error);
    // Fallback to clipboard
    await copyRideToClipboard(ride);
  }
};

export const copyRideToClipboard = async (ride: ShareRideData) => {
  try {
    const message = generateShareMessage(ride);
    await Clipboard.setStringAsync(message);
    
    const { showToast } = useToastStore.getState();
    showToast({ type: 'success', title: 'Copied', message: 'Ride details copied to clipboard.', duration: 4000 });
  } catch (error) {
    console.error('Error copying to clipboard:', error);
    const { showToast } = useToastStore.getState();
    showToast({ type: 'error', title: 'Copy Failed', message: 'Please try again.', duration: 5000 });
  }
};

export const copyRideUrl = async (ride: ShareRideData) => {
  try {
    const url = generateRideUrl(ride);
    await Clipboard.setStringAsync(url);
    
    const { showToast } = useToastStore.getState();
    showToast({ type: 'success', title: 'Link Copied', message: 'Ride link copied.', duration: 4000 });
  } catch (error) {
    console.error('Error copying URL:', error);
    const { showToast } = useToastStore.getState();
    showToast({ type: 'error', title: 'Copy Failed', message: 'Could not copy link.', duration: 5000 });
  }
};