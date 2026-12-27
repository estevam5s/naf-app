import { Stack } from 'expo-router';
import React from 'react';

export default function CoordinatorAuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
    </Stack>
  );
}
