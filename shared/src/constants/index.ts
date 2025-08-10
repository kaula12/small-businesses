// Business industry templates for onboarding
export const INDUSTRY_TEMPLATES = {
  retail: {
    name: 'Retail Shop',
    sample_products: [
      { name: 'Bread', cost_price: 40, sale_price: 50, uom: 'piece' },
      { name: 'Milk 500ml', cost_price: 45, sale_price: 60, uom: 'piece' },
      { name: 'Sugar 1kg', cost_price: 120, sale_price: 150, uom: 'kg' }
    ],
    categories: ['Food & Beverages', 'Household Items', 'Personal Care']
  },
  salon: {
    name: 'Salon/Beauty',
    sample_products: [
      { name: 'Hair Cut', cost_price: 0, sale_price: 200, uom: 'service', is_service: true },
      { name: 'Hair Wash', cost_price: 0, sale_price: 100, uom: 'service', is_service: true },
      { name: 'Manicure', cost_price: 0, sale_price: 300, uom: 'service', is_service: true }
    ],
    categories: ['Hair Services', 'Nail Services', 'Beauty Products']
  },
  food: {
    name: 'Food Business',
    sample_products: [
      { name: 'Chapati', cost_price: 15, sale_price: 25, uom: 'piece' },
      { name: 'Tea', cost_price: 10, sale_price: 20, uom: 'cup' },
      { name: 'Mandazi', cost_price: 8, sale_price: 15, uom: 'piece' }
    ],
    categories: ['Main Meals', 'Beverages', 'Snacks']
  },
  hardware: {
    name: 'Hardware Store',
    sample_products: [
      { name: 'Nails 1kg', cost_price: 180, sale_price: 220, uom: 'kg' },
      { name: 'Cement 50kg', cost_price: 650, sale_price: 750, uom: 'bag' },
      { name: 'Paint 1L', cost_price: 800, sale_price: 1000, uom: 'litre' }
    ],
    categories: ['Building Materials', 'Tools', 'Paint & Finishes']
  },
  services: {
    name: 'Service Business',
    sample_products: [
      { name: 'Consultation', cost_price: 0, sale_price: 500, uom: 'hour', is_service: true },
      { name: 'Repair Service', cost_price: 0, sale_price: 1000, uom: 'service', is_service: true }
    ],
    categories: ['Professional Services', 'Repair Services', 'Consultation']
  }
};

// Kenyan counties for location selection
export const KENYAN_COUNTIES = [
  'Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Eldoret', 'Thika', 'Malindi',
  'Kitale', 'Garissa', 'Kakamega', 'Machakos', 'Meru', 'Nyeri', 'Kericho',
  'Embu', 'Migori', 'Homa Bay', 'Naivasha', 'Voi', 'Kilifi', 'Lamu',
  'Marsabit', 'Wajir', 'Mandera', 'Isiolo', 'Maralal', 'Kapenguria',
  'Lodwar', 'Moyale', 'Bungoma', 'Webuye', 'Busia', 'Siaya', 'Kisii',
  'Keroka', 'Nyamira', 'Bomet', 'Sotik', 'Narok', 'Kilgoris', 'Kajiado',
  'Namanga', 'Loitokitok', 'Machakos', 'Kangundo', 'Makueni', 'Makindu',
  'Kitui', 'Mwingi', 'Tharaka Nithi', 'Chuka', 'Maua', 'Imenti'
];

// Payment methods
export const PAYMENT_METHODS = {
  CASH: 'cash',
  MPESA: 'mpesa',
  BANK: 'bank',
  CREDIT: 'credit'
} as const;

// Expense categories
export const EXPENSE_CATEGORIES = [
  'Stock Purchase',
  'Rent',
  'Utilities',
  'Transport',
  'Marketing',
  'Equipment',
  'Supplies',
  'Professional Services',
  'Insurance',
  'Taxes',
  'Other'
];

// Units of measure
export const UNITS_OF_MEASURE = [
  'piece', 'kg', 'gram', 'litre', 'ml', 'meter', 'cm', 'box', 'pack',
  'bag', 'bottle', 'can', 'service', 'hour', 'day', 'month', 'year'
];

// M-Pesa transaction codes patterns
export const MPESA_PATTERNS = {
  RECEIVED: /([A-Z0-9]{10})\s+Confirmed\.\s+You have received\s+Ksh([\d,]+\.\d{2})\s+from\s+(.+?)\s+(\d+)\s+on\s+(\d{1,2}\/\d{1,2}\/\d{2})\s+at\s+(\d{1,2}:\d{2}\s+[AP]M)/i,
  SENT: /([A-Z0-9]{10})\s+Confirmed\.\s+Ksh([\d,]+\.\d{2})\s+sent to\s+(.+?)\s+(\d+)\s+on\s+(\d{1,2}\/\d{1,2}\/\d{2})\s+at\s+(\d{1,2}:\d{2}\s+[AP]M)/i,
  PAYBILL: /([A-Z0-9]{10})\s+Confirmed\.\s+Ksh([\d,]+\.\d{2})\s+paid to\s+(.+?)\.\s+on\s+(\d{1,2}\/\d{1,2}\/\d{2})\s+at\s+(\d{1,2}:\d{2}\s+[AP]M)/i
};

// App configuration
export const APP_CONFIG = {
  SYNC_INTERVAL: 30000, // 30 seconds
  MAX_OFFLINE_OPERATIONS: 1000,
  RECEIPT_TIMEOUT: 5000,
  QUICK_SALE_TARGET_TIME: 45000, // 45 seconds as per PRD
  LOW_STOCK_WARNING_DAYS: 7,
  BUSINESS_HEALTH_UPDATE_INTERVAL: 86400000 // 24 hours
};

