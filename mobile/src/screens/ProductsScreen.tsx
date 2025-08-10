import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Text, Card, FAB, List, Chip, Searchbar, Button } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAuth } from '../contexts/AuthContext';
import { posService } from '../services/posService';
import { Product } from '@small-business-manager/shared';

const ProductsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { business } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stockLevels, setStockLevels] = useState<Record<string, number>>({});

  useEffect(() => {
    loadProducts();
  }, [business]);

  useEffect(() => {
    // Filter products based on search query
    if (searchQuery.trim() === '') {
      setFilteredProducts(products);
    } else {
      const filtered = products.filter(product =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (product.sku && product.sku.toLowerCase().includes(searchQuery.toLowerCase()))
      );
      setFilteredProducts(filtered);
    }
  }, [searchQuery, products]);

  const loadProducts = async () => {
    if (!business) return;

    try {
      setLoading(true);
      const productList = await posService.getProducts(business.id);
      setProducts(productList);
      setFilteredProducts(productList);

      // Load stock levels for products
      const stockData = await posService.getStockLevels(business.id);
      const stockMap: Record<string, number> = {};
      stockData.forEach(item => {
        stockMap[item.product.id] = item.quantity;
      });
      setStockLevels(stockMap);
    } catch (error) {
      console.error('Load products error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadProducts();
  };

  const formatCurrency = (amount: number) => {
    return `${business?.currency || 'KES'} ${amount.toLocaleString()}`;
  };

  const getStockStatus = (product: Product) => {
    if (product.is_service) return null;
    
    const stock = stockLevels[product.id] || 0;
    if (stock <= 0) return { label: 'Out of Stock', color: '#F44336' };
    if (stock <= product.low_stock_threshold) return { label: 'Low Stock', color: '#FF9800' };
    return { label: 'In Stock', color: '#4CAF50' };
  };

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchSection}>
        <Searchbar
          placeholder="Search products..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchbar}
        />
      </View>

      <ScrollView 
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Summary Card */}
        <Card style={styles.summaryCard}>
          <Card.Content>
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text variant="headlineSmall" style={styles.summaryNumber}>
                  {products.length}
                </Text>
                <Text variant="bodyMedium">Total Products</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text variant="headlineSmall" style={styles.summaryNumber}>
                  {products.filter(p => !p.is_service).length}
                </Text>
                <Text variant="bodyMedium">Physical Items</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text variant="headlineSmall" style={styles.summaryNumber}>
                  {products.filter(p => p.is_service).length}
                </Text>
                <Text variant="bodyMedium">Services</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Products List */}
        <Card style={styles.productsCard}>
          <Card.Content>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              Products ({filteredProducts.length})
            </Text>
            
            {filteredProducts.length === 0 ? (
              <View style={styles.emptyState}>
                <Icon name="inventory" size={64} color="#ccc" />
                <Text variant="headlineSmall" style={styles.emptyTitle}>
                  {searchQuery ? 'No products found' : 'No products yet'}
                </Text>
                <Text variant="bodyMedium" style={styles.emptyText}>
                  {searchQuery 
                    ? 'Try adjusting your search terms'
                    : 'Add your first product to get started'
                  }
                </Text>
                {!searchQuery && (
                  <Button
                    mode="contained"
                    onPress={() => navigation.navigate('AddProduct')}
                    style={styles.emptyButton}
                    icon="add"
                  >
                    Add Product
                  </Button>
                )}
              </View>
            ) : (
              filteredProducts.map((product, index) => {
                const stockStatus = getStockStatus(product);
                const stock = stockLevels[product.id] || 0;
                
                return (
                  <List.Item
                    key={index}
                    title={product.name}
                    description={
                      <View>
                        <Text variant="bodyMedium">
                          {formatCurrency(product.sale_price)} • {product.uom}
                        </Text>
                        {product.sku && (
                          <Text variant="bodySmall" style={styles.skuText}>
                            SKU: {product.sku}
                          </Text>
                        )}
                      </View>
                    }
                    left={(props) => (
                      <View style={styles.productIcon}>
                        <Icon 
                          name={product.is_service ? 'build' : 'inventory'} 
                          size={24} 
                          color="#2196F3" 
                        />
                      </View>
                    )}
                    right={(props) => (
                      <View style={styles.productRight}>
                        {product.is_service ? (
                          <Chip mode="outlined" compact>
                            Service
                          </Chip>
                        ) : (
                          <View style={styles.stockInfo}>
                            <Text variant="bodySmall" style={styles.stockQuantity}>
                              Stock: {stock}
                            </Text>
                            {stockStatus && (
                              <Chip 
                                mode="outlined" 
                                compact
                                textStyle={{ color: stockStatus.color, fontSize: 10 }}
                                style={{ borderColor: stockStatus.color }}
                              >
                                {stockStatus.label}
                              </Chip>
                            )}
                          </View>
                        )}
                      </View>
                    )}
                    style={styles.productItem}
                    onPress={() => {
                      // TODO: Navigate to product details/edit screen
                      console.log('Edit product:', product.name);
                    }}
                  />
                );
              })
            )}
          </Card.Content>
        </Card>
      </ScrollView>

      {/* Floating Action Button */}
      <FAB
        icon="add"
        style={styles.fab}
        onPress={() => navigation.navigate('AddProduct')}
        label="Add Product"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchSection: {
    padding: 16,
    backgroundColor: '#fff',
    elevation: 2,
  },
  searchbar: {
    elevation: 0,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
  },
  summaryCard: {
    margin: 16,
    marginBottom: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryNumber: {
    fontWeight: 'bold',
    color: '#2196F3',
  },
  productsCard: {
    margin: 16,
    marginTop: 8,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 16,
  },
  productItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  productIcon: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 40,
  },
  productRight: {
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  stockInfo: {
    alignItems: 'flex-end',
  },
  stockQuantity: {
    marginBottom: 4,
    color: '#666',
  },
  skuText: {
    color: '#666',
    marginTop: 2,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    marginTop: 16,
    marginBottom: 8,
    color: '#666',
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    marginBottom: 20,
  },
  emptyButton: {
    marginTop: 8,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#2196F3',
  },
});

export default ProductsScreen;

