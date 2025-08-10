import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Supabase configuration
// TODO: Replace with your actual Supabase URL and anon key
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://your-project.supabase.co';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'your-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Database table names
export const TABLES = {
  USERS: 'users',
  BUSINESSES: 'businesses',
  LOCATIONS: 'locations',
  PRODUCTS: 'products',
  STOCK_LEVELS: 'stock_levels',
  CUSTOMERS: 'customers',
  SALES: 'sales',
  SALE_ITEMS: 'sale_items',
  SUPPLIERS: 'suppliers',
  EXPENSES: 'expenses',
  INVENTORY_TRANSACTIONS: 'inventory_transactions',
  PAYMENT_RECORDS: 'payment_records',
  SYNC_OPERATIONS: 'sync_operations',
  BUSINESS_USERS: 'business_users',
} as const;

