import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, Card, Button, Searchbar, List, RadioButton, Snackbar, Chip } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAuth } from '../contexts/AuthContext';
import { posService, QuickSaleItem } from '../services/posService';
import { Product } from '@small-business-manager/shared';

const QuickSaleScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { business } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItems, setSelectedItems] = useState<QuickSaleItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'mpesa' | 'bank' | 'credit'>('cash');
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState('');
  const [showError, setShowError] = useState(false);
  const [startTime] = useState(Date.now());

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
      const productList = await posService.getProducts(business.id);
      setProducts(productList);
      setFilteredProducts(productList);
    } catch (error) {
      console.error('Load products error:', error);
      setError('Failed to load products');
      setShowError(true);
    }
  };

  const addToCart = (product: Product) => {
    const existingItem = selectedItems.find(item => item.product.id === product.id);
    
    if (existingItem) {
      // Increase quantity
      setSelectedItems(items =>
        items.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      // Add new item
      const newItem: QuickSaleItem = {
        product,
        quantity: 1,
        price: product.sale_price,
        discount: 0
      };
      setSelectedItems(items => [...items, newItem]);
    }
  };

  const removeFromCart = (productId: string) => {
    setSelectedItems(items => items.filter(item => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setSelectedItems(items =>
      items.map(item =>
        item.product.id === productId
          ? { ...item, quantity }
          : item
      )
    );
  };

  const calculateTotal = () => {
    return selectedItems.reduce((total, item) => {
      return total + (item.quantity * item.price - item.discount);
    }, 0);
  };

  const handleCompleteSale = async () => {
    if (selectedItems.length === 0) {
      setError('Please add at least one item to the sale');
      setShowError(true);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const saleData = {
        items: selectedItems,
        paymentMethod,
        notes: `Quick sale - ${selectedItems.length} items`
      };

      const { sale, error: saleError } = await posService.createQuickSale(saleData);

      if (saleError) {
        setError(saleError);
        setShowError(true);
        return;
      }

      // Calculate time taken (for PRD metric: target < 45 seconds)
      const timeTaken = (Date.now() - startTime) / 1000;
      console.log(`Sale completed in ${timeTaken.toFixed(1)} seconds`);

      // Show success message
      setShowSuccess(true);
      
      // Reset form
      setSelectedItems([]);
      setPaymentMethod('cash');
      setSearchQuery('');

      // Navigate back after a short delay
      setTimeout(() => {
        navigation.goBack();
      }, 2000);

    } catch (error) {
      console.error('Complete sale error:', error);
      setError('Failed to complete sale');
      setShowError(true);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return `${business?.currency || 'KES'} ${amount.toLocaleString()}`;
  };

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'mpesa': return 'phone-android';
      case 'cash': return 'money';
      case 'bank': return 'account-balance';
      case 'credit': return 'credit-card';
      default: return 'payment';
    }
  };

  return (
    <View style={styles.container}>
      {/* Product Search */}
      <View style={styles.searchSection}>
        <Searchbar
          placeholder="Search products..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchbar}
        />
      </View>

      <ScrollView style={styles.content}>
        {/* Selected Items Cart */}
        {selectedItems.length > 0 && (
          <Card style={styles.cartCard}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.cartTitle}>
                Cart ({selectedItems.length} items)
              </Text>
              {selectedItems.map((item, index) => (
                <View key={index} style={styles.cartItem}>
                  <View style={styles.cartItemInfo}>
                    <Text variant="bodyLarge">{item.product.name}</Text>
                    <Text variant="bodyMedium" style={styles.cartItemPrice}>
                      {formatCurrency(item.price)} x {item.quantity}
                    </Text>
                  </View>
                  <View style={styles.cartItemActions}>
                    <Button
                      mode="outlined"
                      compact
                      onPress={() => updateQuantity(item.product.id, item.quantity - 1)}
                      style={styles.quantityButton}
                    >
                      -
                    </Button>
                    <Text style={styles.quantityText}>{item.quantity}</Text>
                    <Button
                      mode="outlined"
                      compact
                      onPress={() => updateQuantity(item.product.id, item.quantity + 1)}
                      style={styles.quantityButton}
                    >
                      +
                    </Button>
                    <Button
                      mode="text"
                      compact
                      onPress={() => removeFromCart(item.product.id)}
                      textColor="#F44336"
                    >
                      Remove
                    </Button>
                  </View>
                </View>
              ))}
              
              <View style={styles.totalSection}>
                <Text variant="headlineSmall" style={styles.totalText}>
                  Total: {formatCurrency(calculateTotal())}
                </Text>
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Payment Method Selection */}
        {selectedItems.length > 0 && (
          <Card style={styles.paymentCard}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                Payment Method
              </Text>
              <RadioButton.Group onValueChange={setPaymentMethod} value={paymentMethod}>
                <View style={styles.paymentOptions}>
                  {[
                    { value: 'cash', label: 'Cash', icon: 'money' },
                    { value: 'mpesa', label: 'M-Pesa', icon: 'phone-android' },
                    { value: 'bank', label: 'Bank Transfer', icon: 'account-balance' },
                    { value: 'credit', label: 'Credit', icon: 'credit-card' }
                  ].map((option) => (
                    <View key={option.value} style={styles.paymentOption}>
                      <RadioButton value={option.value} />
                      <Icon name={option.icon} size={20} color="#666" style={styles.paymentIcon} />
                      <Text variant="bodyLarge">{option.label}</Text>
                    </View>
                  ))}
                </View>
              </RadioButton.Group>
            </Card.Content>
          </Card>
        )}

        {/* Products List */}
        <Card style={styles.productsCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Products ({filteredProducts.length})
            </Text>
            {filteredProducts.length === 0 ? (
              <Text variant="bodyMedium" style={styles.emptyText}>
                {searchQuery ? 'No products found matching your search.' : 'No products available. Add some products first.'}
              </Text>
            ) : (
              filteredProducts.map((product, index) => (
                <List.Item
                  key={index}
                  title={product.name}
                  description={`${formatCurrency(product.sale_price)} • ${product.uom}`}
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
                    <View style={styles.productActions}>
                      {product.is_service ? (
                        <Chip mode="outlined" compact>Service</Chip>
                      ) : (
                        <Chip mode="outlined" compact>Stock</Chip>
                      )}
                      <Button
                        mode="contained"
                        compact
                        onPress={() => addToCart(product)}
                        style={styles.addButton}
                      >
                        Add
                      </Button>
                    </View>
                  )}
                  style={styles.productItem}
                />
              ))
            )}
          </Card.Content>
        </Card>
      </ScrollView>

      {/* Complete Sale Button */}
      {selectedItems.length > 0 && (
        <View style={styles.bottomSection}>
          <Button
            mode="contained"
            onPress={handleCompleteSale}
            loading={loading}
            disabled={loading}
            style={styles.completeButton}
            icon="check"
          >
            Complete Sale - {formatCurrency(calculateTotal())}
          </Button>
        </View>
      )}

      {/* Success Snackbar */}
      <Snackbar
        visible={showSuccess}
        onDismiss={() => setShowSuccess(false)}
        duration={2000}
        style={styles.successSnackbar}
      >
        Sale completed successfully! 🎉
      </Snackbar>

      {/* Error Snackbar */}
      <Snackbar
        visible={showError}
        onDismiss={() => setShowError(false)}
        duration={4000}
      >
        {error}
      </Snackbar>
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
  cartCard: {
    margin: 16,
    marginBottom: 8,
    backgroundColor: '#E3F2FD',
  },
  cartTitle: {
    fontWeight: 'bold',
    marginBottom: 12,
  },
  cartItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  cartItemInfo: {
    flex: 1,
  },
  cartItemPrice: {
    color: '#666',
    marginTop: 2,
  },
  cartItemActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    minWidth: 40,
    marginHorizontal: 4,
  },
  quantityText: {
    marginHorizontal: 8,
    fontSize: 16,
    fontWeight: 'bold',
  },
  totalSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 2,
    borderTopColor: '#2196F3',
    alignItems: 'center',
  },
  totalText: {
    fontWeight: 'bold',
    color: '#2196F3',
  },
  paymentCard: {
    margin: 16,
    marginTop: 8,
    marginBottom: 8,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 12,
  },
  paymentOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '50%',
    marginBottom: 8,
  },
  paymentIcon: {
    marginLeft: 8,
    marginRight: 8,
  },
  productsCard: {
    margin: 16,
    marginTop: 8,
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
  productActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  addButton: {
    minWidth: 60,
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
    paddingVertical: 20,
  },
  bottomSection: {
    padding: 16,
    backgroundColor: '#fff',
    elevation: 8,
  },
  completeButton: {
    paddingVertical: 8,
  },
  successSnackbar: {
    backgroundColor: '#4CAF50',
  },
});

export default QuickSaleScreen;

