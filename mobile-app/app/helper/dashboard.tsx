import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Switch,
  Pressable,
  ScrollView,
  Alert,
} from 'react-native';
import { getSocket } from '@/src/services/socket';
import * as Location from 'expo-location';

type NearbyIncident = {
  id: string;
  distance: number;
  direction: string;
  severity: 'high' | 'medium' | 'low';
  medicalInfo?: {
    bloodType?: string;
    allergies?: string[];
  };
  timestamp: Date;
};

export default function HelperDashboard() {
  const [isOnDuty, setIsOnDuty] = useState(false);
  const [nearbyIncidents, setNearbyIncidents] = useState<NearbyIncident[]>([]);
  const [socketConnected, setSocketConnected] = useState(false);
  const [locationEnabled, setLocationEnabled] = useState(false);
  const [stats] = useState({
    helpedToday: 0,
    totalHelped: 12,
    averageResponseTime: 4.2,
  });

  useEffect(() => {
    checkLocationPermission();
  }, []);

  useEffect(() => {
    if (isOnDuty) {
      startHelperMode();
    } else {
      stopHelperMode();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOnDuty]);

  const checkLocationPermission = async () => {
    const { status } = await Location.getForegroundPermissionsAsync();
    setLocationEnabled(status === 'granted');
  };

  const startHelperMode = async () => {
    // Check location permission
    if (!locationEnabled) {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Location Required',
          'Please enable location to become available as a helper',
          [{ text: 'OK' }]
        );
        setIsOnDuty(false);
        return;
      }
      setLocationEnabled(true);
    }

    const socket = getSocket();
    socket.connect();

    // Get current location
    const location = await Location.getCurrentPositionAsync({});

    // Emit helper availability
    socket.emit('helper_available', {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      isAvailable: true,
    });

    // Socket event listeners
    socket.on('connect', () => {
      console.log('Helper socket connected');
      setSocketConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('Helper socket disconnected');
      setSocketConnected(false);
    });

    socket.on('nearby_sos', (data: any) => {
      console.log('Nearby SOS:', data);
      const incident: NearbyIncident = {
        id: data.incidentId,
        distance: data.distance || 0,
        direction: data.direction || 'N',
        severity: data.severity || 'medium',
        medicalInfo: data.medicalInfo,
        timestamp: new Date(data.timestamp),
      };
      setNearbyIncidents((prev) => [incident, ...prev]);

      // Show alert modal for new SOS
      Alert.alert(
        '🚨 Emergency Alert',
        `New SOS request ${data.distance?.toFixed(1)} km away. Blood Type: ${
          data.medicalInfo?.bloodType || 'Unknown'
        }`,
        [
          { text: 'Decline', style: 'cancel' },
          {
            text: 'Accept',
            onPress: () => handleAcceptSOS(incident),
          },
        ]
      );
    });

    // Start location updates
    const locationWatcher = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 5000,
        distanceInterval: 10,
      },
      (loc) => {
        socket.emit('helper_location_update', {
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        });
      }
    );

    return () => {
      locationWatcher.remove();
      socket.off('connect');
      socket.off('disconnect');
      socket.off('nearby_sos');
    };
  };

  const stopHelperMode = () => {
    const socket = getSocket();
    socket.emit('helper_unavailable', { isAvailable: false });
    socket.disconnect();
    setSocketConnected(false);
    setNearbyIncidents([]);
  };

  const handleAcceptSOS = (incident: NearbyIncident) => {
    const socket = getSocket();
    socket.emit('accept_sos', { incidentId: incident.id });

    // TODO: Navigate to helper navigation screen once route is configured
    console.log('Navigate to helper/navigate with incident:', incident.id);
  };

  const handleToggleDuty = () => {
    setIsOnDuty(!isOnDuty);
  };

  const getTimeSince = (timestamp: Date): string => {
    const seconds = Math.floor((Date.now() - timestamp.getTime()) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Helper Mode</Text>
          <Text style={styles.headerSubtitle}>
            {isOnDuty ? 'You are available to help' : 'Currently off duty'}
          </Text>
        </View>
        <View style={styles.dutyToggle}>
          <Text style={styles.dutyLabel}>{isOnDuty ? 'ON DUTY' : 'OFF DUTY'}</Text>
          <Switch
            value={isOnDuty}
            onValueChange={handleToggleDuty}
            trackColor={{ false: '#E5E5E5', true: '#34C759' }}
            thumbColor="#FFF"
          />
        </View>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.helpedToday}</Text>
          <Text style={styles.statLabel}>Helped Today</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.totalHelped}</Text>
          <Text style={styles.statLabel}>Total Helped</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.averageResponseTime.toFixed(1)} min</Text>
          <Text style={styles.statLabel}>Avg Response</Text>
        </View>
      </View>

      {/* Connection Status */}
      {isOnDuty && (
        <View style={styles.statusBanner}>
          <View
            style={[
              styles.statusDot,
              socketConnected ? styles.statusDotActive : styles.statusDotInactive,
            ]}
          />
          <Text style={styles.statusText}>
            {socketConnected ? '✓ Connected - Monitoring for emergencies' : '⚠️ Reconnecting...'}
          </Text>
        </View>
      )}

      {/* Nearby Incidents Feed */}
      <ScrollView style={styles.incidentsFeed}>
        <Text style={styles.feedTitle}>
          {isOnDuty
            ? `Nearby Emergencies (${nearbyIncidents.length})`
            : 'Turn on duty to see nearby emergencies'}
        </Text>

        {!isOnDuty && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateEmoji}>👋</Text>
            <Text style={styles.emptyStateTitle}>Ready to Help?</Text>
            <Text style={styles.emptyStateText}>
              Toggle the switch above to start receiving emergency alerts in your area
            </Text>
          </View>
        )}

        {isOnDuty && nearbyIncidents.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateEmoji}>✅</Text>
            <Text style={styles.emptyStateTitle}>All Quiet</Text>
            <Text style={styles.emptyStateText}>
              No emergencies detected nearby. We&apos;ll notify you immediately if someone needs help.
            </Text>
          </View>
        )}

        {nearbyIncidents.map((incident) => (
          <Pressable
            key={incident.id}
            style={styles.incidentCard}
            onPress={() => handleAcceptSOS(incident)}
          >
            <View style={styles.incidentHeader}>
              <View
                style={[
                  styles.severityBadge,
                  incident.severity === 'high' && styles.severityHigh,
                  incident.severity === 'medium' && styles.severityMedium,
                  incident.severity === 'low' && styles.severityLow,
                ]}
              >
                <Text style={styles.severityText}>
                  {incident.severity.toUpperCase()}
                </Text>
              </View>
              <Text style={styles.incidentTime}>{getTimeSince(incident.timestamp)}</Text>
            </View>

            <View style={styles.incidentDetails}>
              <View style={styles.incidentDetailRow}>
                <Text style={styles.incidentIcon}>📍</Text>
                <Text style={styles.incidentText}>
                  {incident.distance.toFixed(1)} km {incident.direction}
                </Text>
              </View>

              {incident.medicalInfo?.bloodType && (
                <View style={styles.incidentDetailRow}>
                  <Text style={styles.incidentIcon}>🩸</Text>
                  <Text style={styles.incidentText}>
                    Blood Type: {incident.medicalInfo.bloodType}
                  </Text>
                </View>
              )}

              {incident.medicalInfo?.allergies && incident.medicalInfo.allergies.length > 0 && (
                <View style={styles.incidentDetailRow}>
                  <Text style={styles.incidentIcon}>⚠️</Text>
                  <Text style={styles.incidentText}>
                    Allergies: {incident.medicalInfo.allergies.join(', ')}
                  </Text>
                </View>
              )}
            </View>

            <Pressable
              style={styles.acceptButton}
              onPress={() => handleAcceptSOS(incident)}
            >
              <Text style={styles.acceptButtonText}>Accept & Navigate</Text>
            </Pressable>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    backgroundColor: '#FFF',
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  dutyToggle: {
    alignItems: 'flex-end',
  },
  dutyLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8F5E9',
    padding: 12,
    marginHorizontal: 20,
    borderRadius: 8,
    marginBottom: 16,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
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
    color: '#1a1a1a',
    fontWeight: '500',
  },
  incidentsFeed: {
    flex: 1,
    paddingHorizontal: 20,
  },
  feedTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 16,
  },
  emptyState: {
    backgroundColor: '#FFF',
    padding: 40,
    borderRadius: 16,
    alignItems: 'center',
  },
  emptyStateEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  incidentCard: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  incidentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  severityBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  severityHigh: {
    backgroundColor: '#FF3B30',
  },
  severityMedium: {
    backgroundColor: '#FF9500',
  },
  severityLow: {
    backgroundColor: '#FFCC00',
  },
  severityText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#FFF',
  },
  incidentTime: {
    fontSize: 12,
    color: '#999',
  },
  incidentDetails: {
    marginBottom: 12,
  },
  incidentDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  incidentIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  incidentText: {
    fontSize: 14,
    color: '#333',
  },
  acceptButton: {
    backgroundColor: '#34C759',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  acceptButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
  },
});
