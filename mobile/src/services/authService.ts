import { supabase } from '../config/supabase';
import { User, Business } from '@small-business-manager/shared';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface AuthUser {
  id: string;
  email: string;
  phone: string;
  name: string;
  role: string;
}

export interface SignUpData {
  email: string;
  password: string;
  name: string;
  phone: string;
}

export interface BusinessSetupData {
  name: string;
  industry: string;
  country: string;
  currency: string;
  timezone: string;
}

class AuthService {
  private currentUser: AuthUser | null = null;
  private currentBusiness: Business | null = null;

  async signUp(data: SignUpData): Promise<{ user: AuthUser; error?: string }> {
    try {
      // Sign up with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            name: data.name,
            phone: data.phone,
          }
        }
      });

      if (authError) {
        return { user: null as any, error: authError.message };
      }

      if (!authData.user) {
        return { user: null as any, error: 'Failed to create user' };
      }

      // Create user profile in our users table
      const { error: profileError } = await supabase
        .from('users')
        .insert({
          id: authData.user.id,
          name: data.name,
          phone: data.phone,
          email: data.email,
          role: 'owner'
        });

      if (profileError) {
        console.error('Profile creation error:', profileError);
        // Continue anyway, profile can be created later
      }

      const user: AuthUser = {
        id: authData.user.id,
        email: data.email,
        phone: data.phone,
        name: data.name,
        role: 'owner'
      };

      this.currentUser = user;
      await this.storeUserData(user);

      return { user };
    } catch (error) {
      console.error('Sign up error:', error);
      return { user: null as any, error: 'An unexpected error occurred' };
    }
  }

  async signIn(email: string, password: string): Promise<{ user: AuthUser; error?: string }> {
    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (authError) {
        return { user: null as any, error: authError.message };
      }

      if (!authData.user) {
        return { user: null as any, error: 'Failed to sign in' };
      }

      // Get user profile
      const { data: profile, error: profileError } = await supabase
        .from('users')
        .select('*')
        .eq('id', authData.user.id)
        .single();

      if (profileError) {
        console.error('Profile fetch error:', profileError);
        // Create profile if it doesn't exist
        const { error: createError } = await supabase
          .from('users')
          .insert({
            id: authData.user.id,
            name: authData.user.user_metadata?.name || 'User',
            phone: authData.user.user_metadata?.phone || '',
            email: authData.user.email || email,
            role: 'owner'
          });

        if (createError) {
          console.error('Profile creation error:', createError);
        }
      }

      const user: AuthUser = {
        id: authData.user.id,
        email: authData.user.email || email,
        phone: profile?.phone || authData.user.user_metadata?.phone || '',
        name: profile?.name || authData.user.user_metadata?.name || 'User',
        role: profile?.role || 'owner'
      };

      this.currentUser = user;
      await this.storeUserData(user);

      // Load user's business if exists
      await this.loadUserBusiness();

      return { user };
    } catch (error) {
      console.error('Sign in error:', error);
      return { user: null as any, error: 'An unexpected error occurred' };
    }
  }

  async signOut(): Promise<void> {
    try {
      await supabase.auth.signOut();
      this.currentUser = null;
      this.currentBusiness = null;
      await AsyncStorage.multiRemove(['user_data', 'business_data']);
    } catch (error) {
      console.error('Sign out error:', error);
    }
  }

  async setupBusiness(businessData: BusinessSetupData): Promise<{ business: Business; error?: string }> {
    try {
      if (!this.currentUser) {
        return { business: null as any, error: 'User not authenticated' };
      }

      const { data, error } = await supabase
        .from('businesses')
        .insert({
          owner_id: this.currentUser.id,
          name: businessData.name,
          industry: businessData.industry,
          country: businessData.country,
          currency: businessData.currency,
          timezone: businessData.timezone
        })
        .select()
        .single();

      if (error) {
        console.error('Business creation error:', error);
        return { business: null as any, error: error.message };
      }

      // Create default location
      const { error: locationError } = await supabase
        .from('locations')
        .insert({
          business_id: data.id,
          name: 'Main Location',
          address: ''
        });

      if (locationError) {
        console.error('Location creation error:', locationError);
      }

      const business: Business = {
        id: data.id,
        owner_id: data.owner_id,
        name: data.name,
        industry: data.industry,
        timezone: data.timezone,
        country: data.country,
        currency: data.currency,
        created_at: new Date(data.created_at)
      };

      this.currentBusiness = business;
      await this.storeBusinessData(business);

      return { business };
    } catch (error) {
      console.error('Business setup error:', error);
      return { business: null as any, error: 'An unexpected error occurred' };
    }
  }

  async loadUserBusiness(): Promise<void> {
    try {
      if (!this.currentUser) return;

      const { data, error } = await supabase
        .from('businesses')
        .select('*')
        .eq('owner_id', this.currentUser.id)
        .single();

      if (error) {
        console.error('Business load error:', error);
        return;
      }

      if (data) {
        const business: Business = {
          id: data.id,
          owner_id: data.owner_id,
          name: data.name,
          industry: data.industry,
          timezone: data.timezone,
          country: data.country,
          currency: data.currency,
          created_at: new Date(data.created_at)
        };

        this.currentBusiness = business;
        await this.storeBusinessData(business);
      }
    } catch (error) {
      console.error('Load business error:', error);
    }
  }

  async getCurrentUser(): Promise<AuthUser | null> {
    if (this.currentUser) {
      return this.currentUser;
    }

    // Try to load from storage
    try {
      const userData = await AsyncStorage.getItem('user_data');
      if (userData) {
        this.currentUser = JSON.parse(userData);
        return this.currentUser;
      }
    } catch (error) {
      console.error('Load user data error:', error);
    }

    // Check Supabase session
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        // Reconstruct user from session
        const { data: profile } = await supabase
          .from('users')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (profile) {
          const user: AuthUser = {
            id: profile.id,
            email: profile.email,
            phone: profile.phone,
            name: profile.name,
            role: profile.role
          };

          this.currentUser = user;
          await this.storeUserData(user);
          await this.loadUserBusiness();
          return user;
        }
      }
    } catch (error) {
      console.error('Session check error:', error);
    }

    return null;
  }

  async getCurrentBusiness(): Promise<Business | null> {
    if (this.currentBusiness) {
      return this.currentBusiness;
    }

    // Try to load from storage
    try {
      const businessData = await AsyncStorage.getItem('business_data');
      if (businessData) {
        this.currentBusiness = JSON.parse(businessData);
        return this.currentBusiness;
      }
    } catch (error) {
      console.error('Load business data error:', error);
    }

    // Try to load from server
    await this.loadUserBusiness();
    return this.currentBusiness;
  }

  private async storeUserData(user: AuthUser): Promise<void> {
    try {
      await AsyncStorage.setItem('user_data', JSON.stringify(user));
    } catch (error) {
      console.error('Store user data error:', error);
    }
  }

  private async storeBusinessData(business: Business): Promise<void> {
    try {
      await AsyncStorage.setItem('business_data', JSON.stringify(business));
    } catch (error) {
      console.error('Store business data error:', error);
    }
  }

  async resetPassword(email: string): Promise<{ error?: string }> {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      if (error) {
        return { error: error.message };
      }
      return {};
    } catch (error) {
      console.error('Reset password error:', error);
      return { error: 'An unexpected error occurred' };
    }
  }

  async updateProfile(updates: Partial<{ name: string; phone: string }>): Promise<{ error?: string }> {
    try {
      if (!this.currentUser) {
        return { error: 'User not authenticated' };
      }

      const { error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', this.currentUser.id);

      if (error) {
        return { error: error.message };
      }

      // Update local user data
      this.currentUser = { ...this.currentUser, ...updates };
      await this.storeUserData(this.currentUser);

      return {};
    } catch (error) {
      console.error('Update profile error:', error);
      return { error: 'An unexpected error occurred' };
    }
  }
}

export const authService = new AuthService();

