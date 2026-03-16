import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Pressable,
  Alert,
  Dimensions,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { getSocket } from '@/src/services/socket';
import * as Location from 'expo-location';

const { width, height } = Dimensions.get('window');

type VictimLocation = {
  latitude: number;
  longitude: number;
};

export default function HelperNavigateScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ incidentId: string }>();
  
  const [victimLocation, setVictimLocation] = useState<VictimLocation | null>(null);
  const [helperLocation, setHelperLocation] = useState<VictimLocation | null>(null);
  const [distance, setDistance] = useState<number>(0);
  const [eta, setETA] = useState<number>(0);
  const [hasArrived, setHasArrived] = useState(false);

  useEffect(() => {
    const socket = getSocket();
    
    // Join the incident room
    socket.emit('helper_joined', { incidentId: params.incidentId });

    // Listen for victim location updates
    socket.on('victim_location_update', (data: any) => {
      console.log('Victim location update:', data);
      setVictimLocation({
        latitude: data.latitude,
        longitude: data.longitude,
      });
      
      if (helperLocation) {
        const dist = calculateDistance(
          helperLocation.latitude,
          helperLocation.longitude,
          data.latitude,
          data.longitude
        );
        setDistance(dist);
        
        // Simple ETA calculation (assuming avg speed of 30 km/h)
        const estimatedETA = (dist / 30) * 60; // minutes
        setETA(Math.round(estimatedETA));
        
        // Auto-detect arrival (within 50 meters)
        if (dist < 0.05) {
          setHasArrived(true);
        }
      }
    });

    // Start tracking helper location
    let locationSubscription: Location.LocationSubscription;
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        locationSubscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            timeInterval: 3000,
            distanceInterval: 10,
          },
          (loc) => {
            const newLocation = {
              latitude: loc.coords.latitude,
              longitude: loc.coords.longitude,
            };
            setHelperLocation(newLocation);
            
            // Send location to server
            socket.emit('helper_location_update', {
              incidentId: params.incidentId,
              ...newLocation,
            });
          }
        );
      }
    })();

    return () => {
      socket.off('victim_location_update');
      if (locationSubscription) {
        locationSubscription.remove();
      }
    };
  }, [params.incidentId, helperLocation]);

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Radius of Earth in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const handleArrived = () => {
    Alert.alert(
      'Confirm Arrival',
      'Have you arrived at the victim\'s location?',
      [
        { text: 'Not Yet', style: 'cancel' },
        {
          text: 'Yes, I\'ve Arrived',
          onPress: () => {
            const socket = getSocket();
            socket.emit('helper_arrived', { incidentId: params.incidentId });
            setHasArrived(true);
            Alert.alert(
              'Great!',
              'The victim has been notified of your arrival. Stay safe!',
              [
                {
                  text: 'OK',
                  onPress: () => router.back(),
                },
              ]
            );
          },
        },
      ]
    );
  };

  const handleCancelHelp = () => {
    Alert.alert(
      'Cancel Help',
      'Are you sure you want to cancel helping this person?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: () => {
            const socket = getSocket();
            socket.emit('helper_cancelled', { incidentId: params.incidentId });
            router.back();
          },
        },
      ]
    );
  };

  const initialRegion = victimLocation
    ? {
        latitude: victimLocation.latitude,
        longitude: victimLocation.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }
    : undefined;

  return (
    <SafeAreaView style={styles.container}>
      {/* Map */}
      {initialRegion && (
        <MapView
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          initialRegion={initialRegion}
          showsUserLocation={true}
          showsMyLocationButton={true}
        >
          {victimLocation && (
            <Marker
              coordinate={victimLocation}
              title="Victim Location"
              description="Person in need of help"
              pinColor="red"
            />
          )}
        </MapView>
      )}

      {!initialRegion && (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading victim location...</Text>
        </View>
      )}

      {/* Info Panel */}
      <View style={styles.infoPanel}>
        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Distance</Text>
            <Text style={styles.infoValue}>{distance.toFixed(2)} km</Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>ETA</Text>
            <Text style={styles.infoValue}>{eta} min</Text>
          </View>
        </View>

        {hasArrived && (
          <View style={styles.arrivedBanner}>
            <Text style={styles.arrivedText}>✅ You have arrived!</Text>
          </View>
        )}

        <View style={styles.actions}>
          <Pressable
            style={({ pressed }) => [
              styles.arrivedButton,
              pressed && styles.buttonPressed,
              hasArrived && styles.arrivedButtonDisabled,
            ]}
            onPress={handleArrived}
            disabled={hasArrived}
          >
            <Text style={styles.arrivedButtonText}>
              {hasArrived ? "✓ Arrived" : "I've Arrived"}
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.cancelButton, pressed && styles.buttonPressed]}
            onPress={handleCancelHelp}
          >
            <Text style={styles.cancelButtonText}>Cancel Help</Text>
          </Pressable>
        </View>
      </View>

      {/* Navigation Instructions */}
      <View style={styles.navInstructions}>
        <Text style={styles.navText}>
          🧭 Follow your device&apos;s GPS to navigate to the victim
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  map: {
    width: width,
    height: height * 0.6,
  },
  loadingContainer: {
    width: width,
    height: height * 0.6,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  infoPanel: {
    backgroundColor: '#FFF',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  infoItem: {
    flex: 1,
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  infoDivider: {
    width: 1,
    backgroundColor: '#E5E5E5',
    marginHorizontal: 20,
  },
  arrivedBanner: {
    backgroundColor: '#E8F5E9',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    alignItems: 'center',
  },
  arrivedText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#34C759',
  },
  actions: {
    gap: 12,
  },
  arrivedButton: {
    backgroundColor: '#34C759',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  arrivedButtonDisabled: {
    backgroundColor: '#B2D8B9',
  },
  arrivedButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
  },
  cancelButton: {
    backgroundColor: '#F8F9FA',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF3B30',
  },
  buttonPressed: {
    opacity: 0.7,
  },
  navInstructions: {
    padding: 16,
    backgroundColor: '#FFF5E6',
    borderBottomWidth: 1,
    borderBottomColor: '#FFE5B4',
  },
  navText: {
    fontSize: 14,
    color: '#856404',
    textAlign: 'center',
  },
});
