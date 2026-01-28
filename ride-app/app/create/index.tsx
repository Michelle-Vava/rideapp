// Lightweight redirect to the tabbed Create screen to avoid duplicate flows.
import React, { useEffect } from 'react';
import { router } from 'expo-router';

export default function CreateRedirect() {
  useEffect(() => {
    router.replace('/(tabs)/create');
  }, []);
  return null;
}