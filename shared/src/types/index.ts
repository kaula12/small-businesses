// Core business entities based on PRD data model
export interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: 'owner' | 'cashier' | 'manager';
  last_login?: Date;
  created_at: Date;
}

export interface Business {
  id: string;
  owner_id: string;
  name: string;
  industry: string;
  timezone: string;
  country: string;
  currency: string;
  created_at: Date;
}

export interface Location {
  id: string;
  business_id: string;
  name: string;
  address?: string;
  phone?: string;
  created_at: Date;
}

export interface Product {
  id: string;
  business_id: string;
  sku?: string;
  name: string;
  description?: string;
  cost_price: number;
  sale_price: number;
  uom: string; // unit of measure
  is_service: boolean;
  barcode?: string;
  low_stock_threshold: number;
  created_at: Date;
}

export interface StockLevel {
  product_id: string;
  location_id: string;
  quantity: number;
  last_updated: Date;
}

export interface Sale {
  id: string;
  business_id: string;
  location_id: string;
  user_id: string;
  customer_id?: string;
  total_amount: number;
  payment_method: 'cash' | 'mpesa' | 'bank' | 'credit';
  status: 'completed' | 'pending' | 'cancelled';
  created_at: Date;
  synced: boolean;
}

export interface SaleItem {
  id: string;
  sale_id: string;
  product_id: string;
  quantity: number;
  price: number;
  discount: number;
}

export interface Expense {
  id: string;
  business_id: string;
  amount: number;
  category: string;
  supplier_id?: string;
  receipt_url?: string;
  description?: string;
  created_at: Date;
  synced: boolean;
}

export interface PaymentRecord {
  id: string;
  business_id: string;
  source: 'mpesa_sms' | 'bank_sms' | 'stk' | 'cash' | 'manual';
  raw_text?: string;
  parsed_amount?: number;
  parsed_reference?: string;
  parsed_timestamp?: Date;
  matched_sale_id?: string;
  created_at: Date;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Sync operation types
export interface SyncOperation {
  id: string;
  entity: string;
  operation: 'create' | 'update' | 'delete';
  payload: any;
  timestamp: Date;
  synced: boolean;
}

// Business health score
export interface BusinessHealth {
  score: number; // 0-100
  status: 'healthy' | 'caution' | 'danger';
  metrics: {
    profit_margin: number;
    cash_balance_trend: number;
    stock_turnover: number;
    overdue_receivables: number;
  };
  recommendations: string[];
}

