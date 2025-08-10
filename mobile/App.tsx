import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Provider as PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthContext } from './src/contexts/AuthContext';
import { authService, AuthUser } from './src/services/authService';
import { Business } from '@small-business-manager/shared';

// Screens
import LoadingScreen from './src/screens/LoadingScreen';
import AuthScreen from './src/screens/AuthScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import MainNavigator from './src/navigation/MainNavigator';

const Stack = createStackNavigator();

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);

  useEffect(() => {
    checkAuthState();
  }, []);

  const checkAuthState = async () => {
    try {
      const currentUser = await authService.getCurrentUser();
      const currentBusiness = await authService.getCurrentBusiness();
      
      setUser(currentUser);
      setBusiness(currentBusiness);
    } catch (error) {
      console.error('Auth state check error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    const { user: signedInUser, error } = await authService.signIn(email, password);
    if (signedInUser) {
      setUser(signedInUser);
      const userBusiness = await authService.getCurrentBusiness();
      setBusiness(userBusiness);
    }
    return { user: signedInUser, error };
  };

  const signUp = async (email: string, password: string, name: string, phone: string) => {
    const { user: signedUpUser, error } = await authService.signUp({
      email,
      password,
      name,
      phone
    });
    if (signedUpUser) {
      setUser(signedUpUser);
    }
    return { user: signedUpUser, error };
  };

  const signOut = async () => {
    await authService.signOut();
    setUser(null);
    setBusiness(null);
  };

  const setupBusiness = async (businessData: any) => {
    const { business: newBusiness, error } = await authService.setupBusiness(businessData);
    if (newBusiness) {
      setBusiness(newBusiness);
    }
    return { business: newBusiness, error };
  };

  const authContextValue = {
    user,
    business,
    signIn,
    signUp,
    signOut,
    setupBusiness,
    isLoading
  };

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <SafeAreaProvider>
      <PaperProvider>
        <AuthContext.Provider value={authContextValue}>
          <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
              {!user ? (
                <Stack.Screen name="Auth" component={AuthScreen} />
              ) : !business ? (
                <Stack.Screen name="Onboarding" component={OnboardingScreen} />
              ) : (
                <Stack.Screen name="Main" component={MainNavigator} />
              )}
            </Stack.Navigator>
          </NavigationContainer>
          <StatusBar style="auto" />
        </AuthContext.Provider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
