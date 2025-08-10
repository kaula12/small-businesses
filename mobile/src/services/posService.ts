import { Product, Sale, SaleItem } from '@small-business-manager/shared';
import { localDB } from '../database/localDB';
import { supabase } from '../config/supabase';
import { authService } from './authService';

export interface QuickSaleItem {
  product: Product;
  quantity: number;
  price: number;
  discount: number;
}

export interface SaleData {
  items: QuickSaleItem[];
  paymentMethod: 'cash' | 'mpesa' | 'bank' | 'credit';
  customerId?: string;
  notes?: string;
}

class POSService {
  async createQuickSale(saleData: SaleData): Promise<{ sale: Sale; error?: string }> {
    try {
      const user = await authService.getCurrentUser();
      const business = await authService.getCurrentBusiness();

      if (!user || !business) {
        return { sale: null as any, error: 'User or business not found' };
      }

      // Calculate total
      const totalAmount = saleData.items.reduce((total, item) => {
        return total + (item.quantity * item.price - item.discount);
      }, 0);

      // Generate sale ID
      const saleId = `sale_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Create sale record
      const sale: Omit<Sale, 'created_at'> = {
        id: saleId,
        business_id: business.id,
        location_id: null, // Will be set to default location
        user_id: user.id,
        customer_id: saleData.customerId,
        total_amount: totalAmount,
        payment_method: saleData.paymentMethod,
        status: 'completed',
        synced: false
      };

      // Save sale to local database
      await localDB.createSale(sale);

      // Create sale items
      for (const item of saleData.items) {
        const saleItemId = `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        const saleItem: SaleItem = {
          id: saleItemId,
          sale_id: saleId,
          product_id: item.product.id,
          quantity: item.quantity,
          price: item.price,
          discount: item.discount
        };

        // Save sale item to local database
        await this.createSaleItem(saleItem);

        // Update stock levels if it's a product (not service)
        if (!item.product.is_service) {
          await this.updateStockAfterSale(item.product.id, item.quantity);
        }
      }

      return { sale: { ...sale, created_at: new Date() } };
    } catch (error) {
      console.error('Create quick sale error:', error);
      return { sale: null as any, error: 'Failed to create sale' };
    }
  }

  private async createSaleItem(saleItem: SaleItem): Promise<void> {
    // For now, we'll store sale items in a simple way
    // In a full implementation, you'd want a proper sale_items table
    await localDB.addSyncOperation('sale_items', saleItem.id, 'create', saleItem);
  }

  private async updateStockAfterSale(productId: string, quantitySold: number): Promise<void> {
    try {
      // Get current stock level (assuming main location for now)
      const currentStock = await localDB.getStockLevel(productId, 'main_location');
      const newStock = Math.max(0, currentStock - quantitySold);
      
      // Update stock level
      await localDB.updateStockLevel(productId, 'main_location', newStock);

      // Add inventory transaction for audit trail
      const transactionId = `inv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const inventoryTransaction = {
        id: transactionId,
        product_id: productId,
        location_id: 'main_location',
        change_qty: -quantitySold,
        transaction_type: 'sale',
        source_ref: null,
        notes: 'Stock deduction from sale',
        created_at: new Date().toISOString()
      };

      await localDB.addSyncOperation('inventory_transactions', transactionId, 'create', inventoryTransaction);
    } catch (error) {
      console.error('Update stock error:', error);
    }
  }

  async getProducts(businessId: string): Promise<Product[]> {
    try {
      // First try to get from local database
      const localProducts = await localDB.getProducts(businessId);
      
      if (localProducts.length > 0) {
        return localProducts;
      }

      // If no local products, try to fetch from server
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('business_id', businessId)
        .order('name');

      if (error) {
        console.error('Fetch products error:', error);
        return [];
      }

      // Store products locally for offline access
      for (const product of data || []) {
        await localDB.createProduct({
          id: product.id,
          business_id: product.business_id,
          sku: product.sku,
          name: product.name,
          description: product.description,
          cost_price: product.cost_price,
          sale_price: product.sale_price,
          uom: product.uom,
          is_service: product.is_service,
          barcode: product.barcode,
          low_stock_threshold: product.low_stock_threshold
        });
      }

      return data?.map(product => ({
        ...product,
        created_at: new Date(product.created_at)
      })) || [];
    } catch (error) {
      console.error('Get products error:', error);
      return [];
    }
  }

  async createProduct(productData: Omit<Product, 'id' | 'created_at'>): Promise<{ product: Product; error?: string }> {
    try {
      const productId = `prod_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      const product: Omit<Product, 'created_at'> = {
        id: productId,
        ...productData
      };

      // Save to local database
      await localDB.createProduct(product);

      // Initialize stock level if it's a product (not service)
      if (!product.is_service) {
        await localDB.updateStockLevel(product.id, 'main_location', 0);
      }

      return { product: { ...product, created_at: new Date() } };
    } catch (error) {
      console.error('Create product error:', error);
      return { product: null as any, error: 'Failed to create product' };
    }
  }

  async updateStockLevel(productId: string, locationId: string, newQuantity: number, reason: string = 'Manual adjustment'): Promise<{ error?: string }> {
    try {
      const currentStock = await localDB.getStockLevel(productId, locationId);
      const changeQty = newQuantity - currentStock;

      // Update stock level
      await localDB.updateStockLevel(productId, locationId, newQuantity);

      // Add inventory transaction for audit trail
      const transactionId = `inv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const inventoryTransaction = {
        id: transactionId,
        product_id: productId,
        location_id: locationId,
        change_qty: changeQty,
        transaction_type: 'adjustment',
        source_ref: null,
        notes: reason,
        created_at: new Date().toISOString()
      };

      await localDB.addSyncOperation('inventory_transactions', transactionId, 'create', inventoryTransaction);

      return {};
    } catch (error) {
      console.error('Update stock level error:', error);
      return { error: 'Failed to update stock level' };
    }
  }

  async getRecentSales(businessId: string, limit: number = 20): Promise<Sale[]> {
    try {
      return await localDB.getSales(businessId, limit);
    } catch (error) {
      console.error('Get recent sales error:', error);
      return [];
    }
  }

  async getStockLevels(businessId: string): Promise<Array<{ product: Product; quantity: number }>> {
    try {
      const products = await this.getProducts(businessId);
      const stockLevels = [];

      for (const product of products) {
        if (!product.is_service) {
          const quantity = await localDB.getStockLevel(product.id, 'main_location');
          stockLevels.push({ product, quantity });
        }
      }

      return stockLevels;
    } catch (error) {
      console.error('Get stock levels error:', error);
      return [];
    }
  }

  async getLowStockProducts(businessId: string): Promise<Array<{ product: Product; quantity: number }>> {
    try {
      const stockLevels = await this.getStockLevels(businessId);
      return stockLevels.filter(item => item.quantity <= item.product.low_stock_threshold);
    } catch (error) {
      console.error('Get low stock products error:', error);
      return [];
    }
  }

  // Bulk import products (for onboarding)
  async bulkImportProducts(businessId: string, products: Array<Omit<Product, 'id' | 'business_id' | 'created_at'>>): Promise<{ success: number; errors: string[] }> {
    let success = 0;
    const errors: string[] = [];

    for (const productData of products) {
      try {
        const { error } = await this.createProduct({
          ...productData,
          business_id: businessId
        });

        if (error) {
          errors.push(`${productData.name}: ${error}`);
        } else {
          success++;
        }
      } catch (error) {
        errors.push(`${productData.name}: ${error}`);
      }
    }

    return { success, errors };
  }

  // Generate receipt data
  async generateReceiptData(saleId: string): Promise<{
    sale: Sale;
    items: Array<{ product: Product; quantity: number; price: number; discount: number; total: number }>;
    business: any;
  } | null> {
    try {
      const business = await authService.getCurrentBusiness();
      if (!business) return null;

      // This is a simplified version - in a full implementation,
      // you'd fetch the complete sale with items from the database
      const sales = await localDB.getSales(business.id, 100);
      const sale = sales.find(s => s.id === saleId);
      
      if (!sale) return null;

      // For now, return mock data - in a full implementation,
      // you'd fetch the actual sale items
      return {
        sale,
        items: [], // Would be populated with actual sale items
        business
      };
    } catch (error) {
      console.error('Generate receipt data error:', error);
      return null;
    }
  }
}

export const posService = new POSService();

