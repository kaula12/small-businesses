import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Text, TextInput, Button, Card, Snackbar } from 'react-native-paper';
import { useAuth } from '../contexts/AuthContext';

const AuthScreen: React.FC = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showError, setShowError] = useState(false);

  const { signIn, signUp } = useAuth();

  const handleAuth = async () => {
    if (!email || !password) {
      setError('Please fill in all required fields');
      setShowError(true);
      return;
    }

    if (isSignUp && (!name || !phone)) {
      setError('Please fill in all required fields');
      setShowError(true);
      return;
    }

    setLoading(true);
    setError('');

    try {
      let result;
      if (isSignUp) {
        result = await signUp(email, password, name, phone);
      } else {
        result = await signIn(email, password);
      }

      if (result.error) {
        setError(result.error);
        setShowError(true);
      }
    } catch (err) {
      setError('An unexpected error occurred');
      setShowError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <Text variant="headlineLarge" style={styles.title}>
            Small Business Manager
          </Text>
          <Text variant="bodyLarge" style={styles.subtitle}>
            Manage your business with ease
          </Text>
        </View>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="headlineSmall" style={styles.cardTitle}>
              {isSignUp ? 'Create Account' : 'Sign In'}
            </Text>

            {isSignUp && (
              <>
                <TextInput
                  label="Full Name"
                  value={name}
                  onChangeText={setName}
                  style={styles.input}
                  mode="outlined"
                />
                <TextInput
                  label="Phone Number"
                  value={phone}
                  onChangeText={setPhone}
                  style={styles.input}
                  mode="outlined"
                  keyboardType="phone-pad"
                  placeholder="+254..."
                />
              </>
            )}

            <TextInput
              label="Email"
              value={email}
              onChangeText={setEmail}
              style={styles.input}
              mode="outlined"
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <TextInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              style={styles.input}
              mode="outlined"
              secureTextEntry
            />

            <Button
              mode="contained"
              onPress={handleAuth}
              loading={loading}
              disabled={loading}
              style={styles.button}
            >
              {isSignUp ? 'Create Account' : 'Sign In'}
            </Button>

            <Button
              mode="text"
              onPress={() => setIsSignUp(!isSignUp)}
              style={styles.switchButton}
            >
              {isSignUp 
                ? 'Already have an account? Sign In' 
                : "Don't have an account? Sign Up"
              }
            </Button>
          </Card.Content>
        </Card>

        <View style={styles.features}>
          <Text variant="titleMedium" style={styles.featuresTitle}>
            Features:
          </Text>
          <Text variant="bodyMedium" style={styles.feature}>
            • Quick sales recording (under 45 seconds)
          </Text>
          <Text variant="bodyMedium" style={styles.feature}>
            • M-Pesa integration & SMS parsing
          </Text>
          <Text variant="bodyMedium" style={styles.feature}>
            • Offline-first with automatic sync
          </Text>
          <Text variant="bodyMedium" style={styles.feature}>
            • KRA-ready reports & exports
          </Text>
          <Text variant="bodyMedium" style={styles.feature}>
            • Inventory management & forecasting
          </Text>
        </View>
      </ScrollView>

      <Snackbar
        visible={showError}
        onDismiss={() => setShowError(false)}
        duration={4000}
      >
        {error}
      </Snackbar>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    textAlign: 'center',
    fontWeight: 'bold',
    color: '#2196F3',
  },
  subtitle: {
    textAlign: 'center',
    marginTop: 8,
    color: '#666',
  },
  card: {
    marginBottom: 20,
  },
  cardTitle: {
    textAlign: 'center',
    marginBottom: 20,
  },
  input: {
    marginBottom: 16,
  },
  button: {
    marginTop: 16,
    marginBottom: 8,
  },
  switchButton: {
    marginTop: 8,
  },
  features: {
    marginTop: 20,
  },
  featuresTitle: {
    marginBottom: 12,
    fontWeight: 'bold',
  },
  feature: {
    marginBottom: 4,
    color: '#666',
  },
});

export default AuthScreen;

