import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card, List, Button } from 'react-native-paper';
import { useAuth } from '../contexts/AuthContext';

const SettingsScreen: React.FC = () => {
  const { user, business, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <ScrollView style={styles.container}>
      {/* Business Info */}
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleLarge" style={styles.title}>
            Business Information
          </Text>
          <List.Item
            title="Business Name"
            description={business?.name}
            left={(props) => <List.Icon {...props} icon="store" />}
          />
          <List.Item
            title="Industry"
            description={business?.industry}
            left={(props) => <List.Icon {...props} icon="business" />}
          />
          <List.Item
            title="Currency"
            description={business?.currency}
            left={(props) => <List.Icon {...props} icon="currency-usd" />}
          />
        </Card.Content>
      </Card>

      {/* User Info */}
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleLarge" style={styles.title}>
            User Information
          </Text>
          <List.Item
            title="Name"
            description={user?.name}
            left={(props) => <List.Icon {...props} icon="account" />}
          />
          <List.Item
            title="Email"
            description={user?.email}
            left={(props) => <List.Icon {...props} icon="email" />}
          />
          <List.Item
            title="Phone"
            description={user?.phone}
            left={(props) => <List.Icon {...props} icon="phone" />}
          />
          <List.Item
            title="Role"
            description={user?.role}
            left={(props) => <List.Icon {...props} icon="badge-account" />}
          />
        </Card.Content>
      </Card>

      {/* App Settings */}
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleLarge" style={styles.title}>
            App Settings
          </Text>
          <List.Item
            title="Sync Status"
            description="Coming soon"
            left={(props) => <List.Icon {...props} icon="sync" />}
          />
          <List.Item
            title="Offline Mode"
            description="Coming soon"
            left={(props) => <List.Icon {...props} icon="cloud-off" />}
          />
          <List.Item
            title="M-Pesa Integration"
            description="Coming soon"
            left={(props) => <List.Icon {...props} icon="phone-android" />}
          />
        </Card.Content>
      </Card>

      {/* Actions */}
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleLarge" style={styles.title}>
            Actions
          </Text>
          <Button
            mode="outlined"
            onPress={handleSignOut}
            style={styles.signOutButton}
            icon="logout"
          >
            Sign Out
          </Button>
        </Card.Content>
      </Card>

      {/* App Info */}
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleLarge" style={styles.title}>
            About
          </Text>
          <Text variant="bodyMedium" style={styles.aboutText}>
            Small Business Manager v1.0.0
          </Text>
          <Text variant="bodySmall" style={styles.aboutText}>
            Built for Kenyan small businesses with global reach.
          </Text>
        </Card.Content>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  card: {
    margin: 16,
    marginBottom: 8,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 12,
  },
  signOutButton: {
    marginTop: 8,
  },
  aboutText: {
    textAlign: 'center',
    color: '#666',
    marginBottom: 4,
  },
});

export default SettingsScreen;

