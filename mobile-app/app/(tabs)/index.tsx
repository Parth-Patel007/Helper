import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  SafeAreaView,
  Platform,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';

export default function SOSDashboard() {
  const router = useRouter();
  const [locationStatus, setLocationStatus] = useState<'unknown' | 'granted' | 'denied'>('unknown');

  React.useEffect(() => {
    checkLocationPermission();
  }, []);

  const checkLocationPermission = async () => {
    const { status } = await Location.getForegroundPermissionsAsync();
    setLocationStatus(status === 'granted' ? 'granted' : 'denied');
  };

  const handleSOSPress = async () => {
    // Check location permission
    if (locationStatus !== 'granted') {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Location Required',
          'Please enable location services to use Emergency SOS',
          [{ text: 'OK' }]
        );
        return;
      }
      setLocationStatus('granted');
    }

    // Get current location
    try {
      const location = await Location.getCurrentPositionAsync({});
      console.log('SOS Triggered at:', location.coords);

      // TODO: Send to backend POST /api/sos
      // For now, navigate to active SOS screen
      router.push({
        pathname: '/sos/active',
        params: {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        },
      });
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert('Error', 'Unable to get your location. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.title}>Emergency SOS</Text>
            <Text style={styles.subtitle}>Tap the button to call for help</Text>
          </View>
          <Pressable
            style={styles.settingsButton}
            onPress={() => router.push('/settings')}
          >
            <Text style={styles.settingsIcon}>⚙️</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.content}>
        {/* Big Red SOS Button */}
        <Pressable
          style={({ pressed }) => [
            styles.sosButton,
            pressed && styles.sosButtonPressed,
          ]}
          onPress={handleSOSPress}
        >
          <View style={styles.sosButtonInner}>
            <Text style={styles.sosText}>SOS</Text>
            <Text style={styles.sosSubtext}>EMERGENCY</Text>
          </View>
        </Pressable>

        {/* Location Status */}
        <View style={styles.statusBar}>
          <View style={[
            styles.statusDot,
            locationStatus === 'granted' ? styles.statusDotActive : styles.statusDotInactive,
          ]} />
          <Text style={styles.statusText}>
            Location: {locationStatus === 'granted' ? 'Active' : 'Disabled'}
          </Text>
        </View>

        {/* Quick Info Cards */}
        <View style={styles.infoCards}>
          <View style={styles.infoCard}>
            <Text style={styles.infoCardTitle}>📍 Your Location</Text>
            <Text style={styles.infoCardText}>
              {locationStatus === 'granted' ? 'Tracking enabled' : 'Please enable location'}
            </Text>
          </View>

          <Pressable
            style={styles.infoCard}
            onPress={() => router.push('/profile/medical-info')}
          >
            <Text style={styles.infoCardTitle}>⚕️ Medical Info</Text>
            <Text style={styles.infoCardText}>Tap to update your medical information</Text>
          </Pressable>

          <Pressable
            style={styles.infoCard}
            onPress={() => router.push('/profile/view')}
          >
            <Text style={styles.infoCardTitle}>👤 Profile</Text>
            <Text style={styles.infoCardText}>View your profile and settings</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Press and hold for 3 seconds to activate emergency SOS
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 0 : 20,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  settingsButton: {
    padding: 8,
  },
  settingsIcon: {
    fontSize: 28,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  sosButton: {
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: '#FF3B30',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FF3B30',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  sosButtonPressed: {
    transform: [{ scale: 0.95 }],
    shadowOpacity: 0.5,
  },
  sosButtonInner: {
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 4,
    borderColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sosText: {
    fontSize: 64,
    fontWeight: 'bold',
    color: '#FFF',
    letterSpacing: 4,
  },
  sosSubtext: {
    fontSize: 18,
    color: '#FFF',
    fontWeight: '600',
    marginTop: 4,
    letterSpacing: 2,
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 40,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 20,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  statusDotActive: {
    backgroundColor: '#34C759',
  },
  statusDotInactive: {
    backgroundColor: '#FF3B30',
  },
  statusText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  infoCards: {
    width: '100%',
    marginTop: 30,
    gap: 12,
  },
  infoCard: {
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  infoCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  infoCardText: {
    fontSize: 14,
    color: '#666',
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
});
