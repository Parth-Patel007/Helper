import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Pressable,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { getSocket } from '@/src/services/socket';

type Helper = {
  id: string;
  name: string;
  distance: number;
  eta: number;
  status: 'assigned' | 'en_route' | 'arrived';
};

export default function ActiveSOSScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ latitude: string; longitude: string }>();
  
  const [status, setStatus] = useState<'searching' | 'found' | 'help_on_way'>('searching');
  const [helpers, setHelpers] = useState<Helper[]>([]);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [socketConnected, setSocketConnected] = useState(false);

  useEffect(() => {
    const socket = getSocket();

    // Connect socket
    socket.connect();

    // Socket event listeners
    const handleConnect = () => {
      console.log('Socket connected');
      setSocketConnected(true);

      // Join SOS room (in real implementation, use actual incidentId)
      socket.emit('join_sos', {
        latitude: parseFloat(params.latitude || '0'),
        longitude: parseFloat(params.longitude || '0'),
      });
    };

    const handleDisconnect = () => {
      console.log('Socket disconnected');
      setSocketConnected(false);
    };

    const handleHelperAssigned = (data: any) => {
      console.log('Helper assigned:', data);
      const newHelper: Helper = {
        id: data.helperId,
        name: data.helperName || 'Helper',
        distance: data.distance || 0,
        eta: data.eta || 5,
        status: 'assigned',
      };
      setHelpers((prev) => [...prev, newHelper]);
      setStatus('found');
    };

    const handleHelperUpdate = (data: any) => {
      console.log('Helper update:', data);
      setHelpers((prev) =>
        prev.map((h) =>
          h.id === data.helperId
            ? { ...h, distance: data.distance, eta: data.eta, status: data.status }
            : h
        )
      );
      if (data.status === 'en_route') {
        setStatus('help_on_way');
      }
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('helper_assigned', handleHelperAssigned);
    socket.on('helper_update', handleHelperUpdate);

    // Timer for elapsed time
    const timer = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('helper_assigned', handleHelperAssigned);
      socket.off('helper_update', handleHelperUpdate);
      clearInterval(timer);
      socket.disconnect();
    };
  }, [params.latitude, params.longitude]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleCancelSOS = () => {
    Alert.alert(
      'Cancel SOS',
      'Are you sure you want to cancel this emergency request?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: () => {
            // TODO: Emit socket event to cancel
            const socket = getSocket();
            socket.emit('cancel_sos', { reason: 'user_cancelled' });
            router.back();
          },
        },
      ]
    );
  };

  const handleCall911 = () => {
    Alert.alert(
      'Call 911',
      'This will dial emergency services',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Call Now',
          style: 'destructive',
          onPress: () => {
            // TODO: Integrate Twilio or native dialer
            console.log('Calling 911...');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.statusIndicator}>
          <View style={styles.pulsingDot} />
          <Text style={styles.headerTitle}>EMERGENCY ACTIVE</Text>
        </View>
        <Text style={styles.timer}>{formatTime(elapsedTime)}</Text>
      </View>

      <ScrollView style={styles.content}>
        {/* Status Card */}
        <View style={styles.statusCard}>
          {status === 'searching' && (
            <>
              <ActivityIndicator size="large" color="#FF3B30" />
              <Text style={styles.statusTitle}>Searching for nearby helpers...</Text>
              <Text style={styles.statusSubtext}>
                Expanding search radius to find available helpers in your area
              </Text>
            </>
          )}

          {status === 'found' && (
            <>
              <Text style={styles.statusEmoji}>✅</Text>
              <Text style={styles.statusTitle}>Helper Found!</Text>
              <Text style={styles.statusSubtext}>A helper has been assigned to your emergency</Text>
            </>
          )}

          {status === 'help_on_way' && (
            <>
              <Text style={styles.statusEmoji}>🚗</Text>
              <Text style={styles.statusTitle}>Help is on the way</Text>
              <Text style={styles.statusSubtext}>Your helper is heading to your location</Text>
            </>
          )}
        </View>

        {/* Helpers List */}
        {helpers.length > 0 && (
          <View style={styles.helpersList}>
            <Text style={styles.helpersTitle}>Assigned Helpers ({helpers.length})</Text>
            {helpers.map((helper) => (
              <View key={helper.id} style={styles.helperCard}>
                <View style={styles.helperAvatarContainer}>
                  <Text style={styles.helperAvatar}>
                    {helper.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.helperInfo}>
                  <Text style={styles.helperName}>{helper.name}</Text>
                  <Text style={styles.helperDetails}>
                    {helper.distance.toFixed(1)} km away • ETA {helper.eta} min
                  </Text>
                  <Text
                    style={[
                      styles.helperStatus,
                      helper.status === 'arrived' && styles.helperStatusArrived,
                    ]}
                  >
                    {helper.status === 'assigned' && '📍 Notified'}
                    {helper.status === 'en_route' && '🚗 En Route'}
                    {helper.status === 'arrived' && '✅ Arrived'}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Connection Status */}
        <View style={styles.connectionBadge}>
          <View
            style={[
              styles.connectionDot,
              socketConnected ? styles.connectionDotActive : styles.connectionDotInactive,
            ]}
          />
          <Text style={styles.connectionText}>
            {socketConnected ? 'Connected' : 'Reconnecting...'}
          </Text>
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <Pressable
          style={({ pressed }) => [styles.call911Button, pressed && styles.buttonPressed]}
          onPress={handleCall911}
        >
          <Text style={styles.call911Text}>📞 Call 911</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.cancelButton, pressed && styles.buttonPressed]}
          onPress={handleCancelSOS}
        >
          <Text style={styles.cancelText}>Cancel SOS</Text>
        </Pressable>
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
    backgroundColor: '#FF3B30',
    padding: 20,
    alignItems: 'center',
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  pulsingDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FFF',
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
    letterSpacing: 1,
  },
  timer: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFF',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  statusCard: {
    backgroundColor: '#F8F9FA',
    padding: 30,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  statusEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  statusTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginTop: 12,
    textAlign: 'center',
  },
  statusSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  helpersList: {
    marginBottom: 20,
  },
  helpersTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  helperCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius:12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  helperAvatarContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  helperAvatar: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFF',
  },
  helperInfo: {
    flex: 1,
  },
  helperName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  helperDetails: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  helperStatus: {
    fontSize: 13,
    color: '#007AFF',
    fontWeight: '500',
  },
  helperStatusArrived: {
    color: '#34C759',
  },
  connectionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  connectionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  connectionDotActive: {
    backgroundColor: '#34C759',
  },
  connectionDotInactive: {
    backgroundColor: '#FF3B30',
  },
  connectionText: {
    fontSize: 12,
    color: '#999',
  },
  actions: {
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  call911Button: {
    backgroundColor: '#FF3B30',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  call911Text: {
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
  cancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  buttonPressed: {
    opacity: 0.7,
  },
});
