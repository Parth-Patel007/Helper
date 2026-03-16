import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider } from '@/src/contexts/AuthContext';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <AuthProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="welcome" options={{ headerShown: false }} />
          <Stack.Screen name="auth/login" options={{ title: 'Login', headerBackTitle: 'Back' }} />
          <Stack.Screen name="auth/signup" options={{ title: 'Sign Up', headerBackTitle: 'Back' }} />
          <Stack.Screen name="sos/active" options={{ title: 'Emergency Active', headerBackTitle: 'Back' }} />
          <Stack.Screen name="helper/dashboard" options={{ title: 'Helper Dashboard', headerShown: false }} />
          <Stack.Screen name="helper/navigate" options={{ title: 'Navigate to Victim', headerBackTitle: 'Back' }} />
          <Stack.Screen name="profile/view" options={{ title: 'My Profile', headerBackTitle: 'Back' }} />
          <Stack.Screen name="profile/medical-info" options={{ title: 'Medical Information', headerBackTitle: 'Back' }} />
          <Stack.Screen name="settings" options={{ title: 'Settings', headerBackTitle: 'Back' }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </AuthProvider>
  );
}
