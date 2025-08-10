import * as SQLite from 'expo-sqlite';
import { Sale, Product, SyncOperation, Expense } from '@small-business-manager/shared';

// Local SQLite database for offline storage
export class LocalDatabase {
  private db: SQLite.SQLiteDatabase;

  constructor() {
    this.db = SQLite.openDatabaseSync('small_business.db');
    this.initializeTables();
  }

  private initializeTables() {
    // Create local tables that mirror the server schema
    this.db.execSync(`
      PRAGMA journal_mode = WAL;
      
      -- Products table
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        business_id TEXT NOT NULL,
        sku TEXT,
        name TEXT NOT NULL,
        description TEXT,
        cost_price REAL NOT NULL DEFAULT 0,
        sale_price REAL NOT NULL,
        uom TEXT NOT NULL DEFAULT 'piece',
        is_service INTEGER DEFAULT 0,
        barcode TEXT,
        low_stock_threshold INTEGER DEFAULT 5,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        synced INTEGER DEFAULT 0
      );

      -- Sales table
      CREATE TABLE IF NOT EXISTS sales (
        id TEXT PRIMARY KEY,
        business_id TEXT NOT NULL,
        location_id TEXT,
        user_id TEXT,
        customer_id TEXT,
        total_amount REAL NOT NULL,
        payment_method TEXT NOT NULL,
        status TEXT DEFAULT 'completed',
        receipt_number TEXT,
        notes TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        synced INTEGER DEFAULT 0
      );

      -- Sale items table
      CREATE TABLE IF NOT EXISTS sale_items (
        id TEXT PRIMARY KEY,
        sale_id TEXT NOT NULL,
        product_id TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        price REAL NOT NULL,
        discount REAL DEFAULT 0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        synced INTEGER DEFAULT 0,
        FOREIGN KEY (sale_id) REFERENCES sales (id)
      );

      -- Stock levels table
      CREATE TABLE IF NOT EXISTS stock_levels (
        product_id TEXT NOT NULL,
        location_id TEXT NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 0,
        last_updated TEXT DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (product_id, location_id)
      );

      -- Expenses table
      CREATE TABLE IF NOT EXISTS expenses (
        id TEXT PRIMARY KEY,
        business_id TEXT NOT NULL,
        amount REAL NOT NULL,
        category TEXT NOT NULL,
        supplier_id TEXT,
        receipt_url TEXT,
        description TEXT,
        expense_date TEXT DEFAULT CURRENT_DATE,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        synced INTEGER DEFAULT 0
      );

      -- Sync operations queue
      CREATE TABLE IF NOT EXISTS sync_operations (
        id TEXT PRIMARY KEY,
        entity_type TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        operation TEXT NOT NULL,
        payload TEXT NOT NULL,
        client_timestamp TEXT NOT NULL,
        status TEXT DEFAULT 'pending',
        retry_count INTEGER DEFAULT 0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );

      -- Customers table
      CREATE TABLE IF NOT EXISTS customers (
        id TEXT PRIMARY KEY,
        business_id TEXT NOT NULL,
        name TEXT NOT NULL,
        phone TEXT,
        email TEXT,
        address TEXT,
        credit_limit REAL DEFAULT 0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        synced INTEGER DEFAULT 0
      );

      -- Create indexes for performance
      CREATE INDEX IF NOT EXISTS idx_products_business_id ON products(business_id);
      CREATE INDEX IF NOT EXISTS idx_sales_business_id ON sales(business_id);
      CREATE INDEX IF NOT EXISTS idx_sales_created_at ON sales(created_at);
      CREATE INDEX IF NOT EXISTS idx_sync_operations_status ON sync_operations(status);
      CREATE INDEX IF NOT EXISTS idx_expenses_business_id ON expenses(business_id);
    `);
  }

  // Product operations
  async createProduct(product: Omit<Product, 'created_at'>): Promise<void> {
    const statement = this.db.prepareSync(`
      INSERT INTO products (id, business_id, sku, name, description, cost_price, sale_price, uom, is_service, barcode, low_stock_threshold)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    statement.executeSync([
      product.id,
      product.business_id,
      product.sku || null,
      product.name,
      product.description || null,
      product.cost_price,
      product.sale_price,
      product.uom,
      product.is_service ? 1 : 0,
      product.barcode || null,
      product.low_stock_threshold
    ]);
  }

  async getProducts(businessId: string): Promise<Product[]> {
    const statement = this.db.prepareSync('SELECT * FROM products WHERE business_id = ? ORDER BY name');
    const result = statement.executeSync([businessId]);
    
    return result.getAllSync().map(row => ({
      ...row,
      is_service: Boolean(row.is_service),
      created_at: new Date(row.created_at as string)
    })) as Product[];
  }

  // Sale operations
  async createSale(sale: Omit<Sale, 'created_at'>): Promise<void> {
    const statement = this.db.prepareSync(`
      INSERT INTO sales (id, business_id, location_id, user_id, customer_id, total_amount, payment_method, status, receipt_number, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    statement.executeSync([
      sale.id,
      sale.business_id,
      sale.location_id || null,
      sale.user_id,
      sale.customer_id || null,
      sale.total_amount,
      sale.payment_method,
      sale.status,
      null, // receipt_number will be generated on server
      null
    ]);

    // Add to sync queue
    await this.addSyncOperation('sales', sale.id, 'create', sale);
  }

  async getSales(businessId: string, limit: number = 50): Promise<Sale[]> {
    const statement = this.db.prepareSync(`
      SELECT * FROM sales 
      WHERE business_id = ? 
      ORDER BY created_at DESC 
      LIMIT ?
    `);
    const result = statement.executeSync([businessId, limit]);
    
    return result.getAllSync().map(row => ({
      ...row,
      synced: Boolean(row.synced),
      created_at: new Date(row.created_at as string)
    })) as Sale[];
  }

  // Sync operations
  async addSyncOperation(entityType: string, entityId: string, operation: string, payload: any): Promise<void> {
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const statement = this.db.prepareSync(`
      INSERT INTO sync_operations (id, entity_type, entity_id, operation, payload, client_timestamp)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    
    statement.executeSync([
      id,
      entityType,
      entityId,
      operation,
      JSON.stringify(payload),
      new Date().toISOString()
    ]);
  }

  async getPendingSyncOperations(): Promise<SyncOperation[]> {
    const statement = this.db.prepareSync('SELECT * FROM sync_operations WHERE status = ? ORDER BY created_at');
    const result = statement.executeSync(['pending']);
    
    return result.getAllSync().map(row => ({
      id: row.id as string,
      entity: row.entity_type as string,
      operation: row.operation as 'create' | 'update' | 'delete',
      payload: JSON.parse(row.payload as string),
      timestamp: new Date(row.client_timestamp as string),
      synced: false
    }));
  }

  async markSyncOperationComplete(operationId: string): Promise<void> {
    const statement = this.db.prepareSync('UPDATE sync_operations SET status = ? WHERE id = ?');
    statement.executeSync(['completed', operationId]);
  }

  // Stock level operations
  async updateStockLevel(productId: string, locationId: string, quantity: number): Promise<void> {
    const statement = this.db.prepareSync(`
      INSERT OR REPLACE INTO stock_levels (product_id, location_id, quantity, last_updated)
      VALUES (?, ?, ?, ?)
    `);
    
    statement.executeSync([productId, locationId, quantity, new Date().toISOString()]);
  }

  async getStockLevel(productId: string, locationId: string): Promise<number> {
    const statement = this.db.prepareSync('SELECT quantity FROM stock_levels WHERE product_id = ? AND location_id = ?');
    const result = statement.executeSync([productId, locationId]);
    const row = result.getFirstSync();
    
    return row ? (row.quantity as number) : 0;
  }

  // Expense operations
  async createExpense(expense: Omit<Expense, 'created_at'>): Promise<void> {
    const statement = this.db.prepareSync(`
      INSERT INTO expenses (id, business_id, amount, category, supplier_id, receipt_url, description, expense_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    statement.executeSync([
      expense.id,
      expense.business_id,
      expense.amount,
      expense.category,
      expense.supplier_id || null,
      expense.receipt_url || null,
      expense.description || null,
      new Date().toISOString().split('T')[0] // YYYY-MM-DD format
    ]);

    // Add to sync queue
    await this.addSyncOperation('expenses', expense.id, 'create', expense);
  }

  async getExpenses(businessId: string, limit: number = 50): Promise<Expense[]> {
    const statement = this.db.prepareSync(`
      SELECT * FROM expenses 
      WHERE business_id = ? 
      ORDER BY created_at DESC 
      LIMIT ?
    `);
    const result = statement.executeSync([businessId, limit]);
    
    return result.getAllSync().map(row => ({
      ...row,
      synced: Boolean(row.synced),
      created_at: new Date(row.created_at as string)
    })) as Expense[];
  }

  // Clear all data (for testing/reset)
  async clearAllData(): Promise<void> {
    this.db.execSync(`
      DELETE FROM products;
      DELETE FROM sales;
      DELETE FROM sale_items;
      DELETE FROM stock_levels;
      DELETE FROM expenses;
      DELETE FROM sync_operations;
      DELETE FROM customers;
    `);
  }
}

// Singleton instance
export const localDB = new LocalDatabase();

