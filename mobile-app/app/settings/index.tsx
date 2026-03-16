import React from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/src/contexts/AuthContext';

export default function SettingsScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);
  const [locationAlways, setLocationAlways] = React.useState(false);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          try {
            await logout();
            router.replace('/welcome');
          } catch {
            Alert.alert('Error', 'Failed to logout');
          }
        },
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This action cannot be undone. All your data will be permanently deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Feature Coming Soon', 'Account deletion will be implemented soon');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
        </View>

        {/* Profile Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profile</Text>
          
          <Pressable
            style={styles.listItem}
            onPress={() => router.push('/profile/view')}
          >
            <View style={styles.listItemLeft}>
              <Text style={styles.listItemIcon}>👤</Text>
              <View>
                <Text style={styles.listItemTitle}>My Profile</Text>
                <Text style={styles.listItemSubtitle}>{user?.name}</Text>
              </View>
            </View>
            <Text style={styles.listItemChevron}>›</Text>
          </Pressable>

          <Pressable
            style={styles.listItem}
            onPress={() => router.push('/profile/medical-info')}
          >
            <View style={styles.listItemLeft}>
              <Text style={styles.listItemIcon}>⚕️</Text>
              <View>
                <Text style={styles.listItemTitle}>Medical Information</Text>
                <Text style={styles.listItemSubtitle}>
                  {user?.medicalInfo?.bloodType || 'Not set'}
                </Text>
              </View>
            </View>
            <Text style={styles.listItemChevron}>›</Text>
          </Pressable>
        </View>

        {/* Notifications Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          
          <View style={styles.listItem}>
            <View style={styles.listItemLeft}>
              <Text style={styles.listItemIcon}>🔔</Text>
              <View style={styles.flex}>
                <Text style={styles.listItemTitle}>Push Notifications</Text>
                <Text style={styles.listItemSubtitle}>
                  Receive emergency alerts
                </Text>
              </View>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: '#E5E5E5', true: '#34C759' }}
            />
          </View>
        </View>

        {/* Location Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location</Text>
          
          <View style={styles.listItem}>
            <View style={styles.listItemLeft}>
              <Text style={styles.listItemIcon}>📍</Text>
              <View style={styles.flex}>
                <Text style={styles.listItemTitle}>Location Tracking</Text>
                <Text style={styles.listItemSubtitle}>
                  {locationAlways ? 'Always enabled' : 'When on duty only'}
                </Text>
              </View>
            </View>
            <Switch
              value={locationAlways}
              onValueChange={setLocationAlways}
              trackColor={{ false: '#E5E5E5', true: '#34C759' }}
            />
          </View>
        </View>

        {/* App Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App</Text>
          
          <Pressable
            style={styles.listItem}
            onPress={() => Alert.alert('Theme', 'Theme switcher coming soon!')}
          >
            <View style={styles.listItemLeft}>
              <Text style={styles.listItemIcon}>🎨</Text>
              <Text style={styles.listItemTitle}>Theme</Text>
            </View>
            <View style={styles.listItemRight}>
              <Text style={styles.listItemValue}>Light</Text>
              <Text style={styles.listItemChevron}>›</Text>
            </View>
          </Pressable>

          <Pressable
            style={styles.listItem}
            onPress={() => Alert.alert('Language', 'Language switcher coming soon!')}
          >
            <View style={styles.listItemLeft}>
              <Text style={styles.listItemIcon}>🌐</Text>
              <Text style={styles.listItemTitle}>Language</Text>
            </View>
            <View style={styles.listItemRight}>
              <Text style={styles.listItemValue}>English</Text>
              <Text style={styles.listItemChevron}>›</Text>
            </View>
          </Pressable>
        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          
          <Pressable
            style={styles.listItem}
            onPress={() => Alert.alert('Help', 'Help center coming soon!')}
          >
            <View style={styles.listItemLeft}>
              <Text style={styles.listItemIcon}>❓</Text>
              <Text style={styles.listItemTitle}>Help & Support</Text>
            </View>
            <Text style={styles.listItemChevron}>›</Text>
          </Pressable>

          <Pressable
            style={styles.listItem}
            onPress={() => Alert.alert('Privacy Policy', 'View privacy policy')}
          >
            <View style={styles.listItemLeft}>
              <Text style={styles.listItemIcon}>🔒</Text>
              <Text style={styles.listItemTitle}>Privacy Policy</Text>
            </View>
            <Text style={styles.listItemChevron}>›</Text>
          </Pressable>

          <Pressable
            style={styles.listItem}
            onPress={() => Alert.alert('Terms of Service', 'View terms of service')}
          >
            <View style={styles.listItemLeft}>
              <Text style={styles.listItemIcon}>📄</Text>
              <Text style={styles.listItemTitle}>Terms of Service</Text>
            </View>
            <Text style={styles.listItemChevron}>›</Text>
          </Pressable>
        </View>

        {/* Account Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          
          <Pressable style={styles.listItem} onPress={handleLogout}>
            <View style={styles.listItemLeft}>
              <Text style={styles.listItemIcon}>🚪</Text>
              <Text style={[styles.listItemTitle, styles.logoutText]}>Logout</Text>
            </View>
          </Pressable>

          <Pressable style={styles.listItem} onPress={handleDeleteAccount}>
            <View style={styles.listItemLeft}>
              <Text style={styles.listItemIcon}>⚠️</Text>
              <Text style={[styles.listItemTitle, styles.deleteText]}>Delete Account</Text>
            </View>
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={styles.versionText}>Mobile SOS v1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 20,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  section: {
    marginTop: 24,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E5E5E5',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
    backgroundColor: '#F8F9FA',
  },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  listItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  listItemIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  listItemTitle: {
    fontSize: 16,
    color: '#1a1a1a',
    fontWeight: '500',
  },
  listItemSubtitle: {
    fontSize: 13,
    color: '#999',
    marginTop: 2,
  },
  listItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  listItemValue: {
    fontSize: 14,
    color: '#999',
    marginRight: 8,
  },
  listItemChevron: {
    fontSize: 24,
    color: '#C7C7CC',
    fontWeight: '300',
  },
  flex: {
    flex: 1,
  },
  logoutText: {
    color: '#007AFF',
  },
  deleteText: {
    color: '#FF3B30',
  },
  footer: {
    padding: 40,
    alignItems: 'center',
  },
  versionText: {
    fontSize: 13,
    color: '#999',
  },
});
