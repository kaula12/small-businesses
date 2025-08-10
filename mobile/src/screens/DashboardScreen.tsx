import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Text, Card, Button, FAB, Chip } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAuth } from '../contexts/AuthContext';
import { posService } from '../services/posService';
import { Sale, Product } from '@small-business-manager/shared';
import { format, startOfDay, endOfDay } from 'date-fns';

interface DashboardStats {
  todaySales: number;
  todayTransactions: number;
  lowStockCount: number;
  totalProducts: number;
}

const DashboardScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user, business } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    todaySales: 0,
    todayTransactions: 0,
    lowStockCount: 0,
    totalProducts: 0
  });
  const [recentSales, setRecentSales] = useState<Sale[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<Array<{ product: Product; quantity: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, [business]);

  const loadDashboardData = async () => {
    if (!business) return;

    try {
      setLoading(true);

      // Load recent sales
      const sales = await posService.getRecentSales(business.id, 10);
      setRecentSales(sales);

      // Calculate today's stats
      const today = new Date();
      const todaySales = sales.filter(sale => {
        const saleDate = new Date(sale.created_at);
        return saleDate >= startOfDay(today) && saleDate <= endOfDay(today);
      });

      const todayRevenue = todaySales.reduce((sum, sale) => sum + sale.total_amount, 0);

      // Load products and stock info
      const products = await posService.getProducts(business.id);
      const lowStock = await posService.getLowStockProducts(business.id);

      setStats({
        todaySales: todayRevenue,
        todayTransactions: todaySales.length,
        lowStockCount: lowStock.length,
        totalProducts: products.length
      });

      setLowStockProducts(lowStock.slice(0, 5)); // Show top 5 low stock items
    } catch (error) {
      console.error('Load dashboard data error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  const formatCurrency = (amount: number) => {
    return `${business?.currency || 'KES'} ${amount.toLocaleString()}`;
  };

  const getPaymentMethodColor = (method: string) => {
    switch (method) {
      case 'mpesa': return '#4CAF50';
      case 'cash': return '#FF9800';
      case 'bank': return '#2196F3';
      case 'credit': return '#F44336';
      default: return '#757575';
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text variant="headlineSmall">Welcome back, {user?.name}!</Text>
          <Text variant="bodyLarge" style={styles.businessName}>
            {business?.name}
          </Text>
          <Text variant="bodyMedium" style={styles.date}>
            {format(new Date(), 'EEEE, MMMM d, yyyy')}
          </Text>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <Card style={[styles.statCard, styles.primaryCard]}>
            <Card.Content style={styles.statContent}>
              <Icon name="attach-money" size={32} color="#fff" />
              <View style={styles.statText}>
                <Text variant="headlineSmall" style={styles.statValue}>
                  {formatCurrency(stats.todaySales)}
                </Text>
                <Text variant="bodyMedium" style={styles.statLabel}>
                  Today's Sales
                </Text>
              </View>
            </Card.Content>
          </Card>

          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Icon name="receipt" size={28} color="#2196F3" />
              <View style={styles.statText}>
                <Text variant="headlineSmall" style={styles.statValueSecondary}>
                  {stats.todayTransactions}
                </Text>
                <Text variant="bodyMedium" style={styles.statLabelSecondary}>
                  Transactions
                </Text>
              </View>
            </Card.Content>
          </Card>
        </View>

        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Icon name="inventory" size={28} color="#4CAF50" />
              <View style={styles.statText}>
                <Text variant="headlineSmall" style={styles.statValueSecondary}>
                  {stats.totalProducts}
                </Text>
                <Text variant="bodyMedium" style={styles.statLabelSecondary}>
                  Products
                </Text>
              </View>
            </Card.Content>
          </Card>

          <Card style={[styles.statCard, stats.lowStockCount > 0 && styles.warningCard]}>
            <Card.Content style={styles.statContent}>
              <Icon 
                name="warning" 
                size={28} 
                color={stats.lowStockCount > 0 ? "#fff" : "#FF9800"} 
              />
              <View style={styles.statText}>
                <Text 
                  variant="headlineSmall" 
                  style={stats.lowStockCount > 0 ? styles.statValue : styles.statValueSecondary}
                >
                  {stats.lowStockCount}
                </Text>
                <Text 
                  variant="bodyMedium" 
                  style={stats.lowStockCount > 0 ? styles.statLabel : styles.statLabelSecondary}
                >
                  Low Stock
                </Text>
              </View>
            </Card.Content>
          </Card>
        </View>

        {/* Quick Actions */}
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              Quick Actions
            </Text>
            <View style={styles.quickActions}>
              <Button
                mode="contained"
                onPress={() => navigation.navigate('QuickSale')}
                style={styles.actionButton}
                icon="point-of-sale"
              >
                Quick Sale
              </Button>
              <Button
                mode="outlined"
                onPress={() => navigation.navigate('AddExpense')}
                style={styles.actionButton}
                icon="receipt-long"
              >
                Add Expense
              </Button>
            </View>
          </Card.Content>
        </Card>

        {/* Low Stock Alert */}
        {lowStockProducts.length > 0 && (
          <Card style={[styles.card, styles.alertCard]}>
            <Card.Content>
              <View style={styles.alertHeader}>
                <Icon name="warning" size={24} color="#FF9800" />
                <Text variant="titleMedium" style={styles.alertTitle}>
                  Low Stock Alert
                </Text>
              </View>
              {lowStockProducts.map((item, index) => (
                <View key={index} style={styles.lowStockItem}>
                  <Text variant="bodyLarge">{item.product.name}</Text>
                  <Chip mode="outlined" textStyle={styles.stockChip}>
                    {item.quantity} left
                  </Chip>
                </View>
              ))}
              <Button
                mode="text"
                onPress={() => navigation.navigate('Products')}
                style={styles.viewAllButton}
              >
                View All Products
              </Button>
            </Card.Content>
          </Card>
        )}

        {/* Recent Sales */}
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              Recent Sales
            </Text>
            {recentSales.length === 0 ? (
              <Text variant="bodyMedium" style={styles.emptyText}>
                No sales recorded yet. Start by making your first sale!
              </Text>
            ) : (
              recentSales.slice(0, 5).map((sale, index) => (
                <View key={index} style={styles.saleItem}>
                  <View style={styles.saleInfo}>
                    <Text variant="bodyLarge">
                      {formatCurrency(sale.total_amount)}
                    </Text>
                    <Text variant="bodySmall" style={styles.saleDate}>
                      {format(new Date(sale.created_at), 'MMM d, h:mm a')}
                    </Text>
                  </View>
                  <Chip 
                    mode="outlined" 
                    textStyle={{ color: getPaymentMethodColor(sale.payment_method) }}
                    style={{ borderColor: getPaymentMethodColor(sale.payment_method) }}
                  >
                    {sale.payment_method.toUpperCase()}
                  </Chip>
                </View>
              ))
            )}
            {recentSales.length > 5 && (
              <Button
                mode="text"
                onPress={() => navigation.navigate('Reports')}
                style={styles.viewAllButton}
              >
                View All Sales
              </Button>
            )}
          </Card.Content>
        </Card>
      </ScrollView>

      {/* Floating Action Button */}
      <FAB
        icon="add"
        style={styles.fab}
        onPress={() => navigation.navigate('QuickSale')}
        label="Quick Sale"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 40,
    backgroundColor: '#fff',
  },
  businessName: {
    color: '#2196F3',
    fontWeight: 'bold',
    marginTop: 4,
  },
  date: {
    color: '#666',
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
  },
  primaryCard: {
    backgroundColor: '#2196F3',
  },
  warningCard: {
    backgroundColor: '#FF9800',
  },
  statContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  statText: {
    marginLeft: 12,
    flex: 1,
  },
  statValue: {
    color: '#fff',
    fontWeight: 'bold',
  },
  statLabel: {
    color: '#fff',
    opacity: 0.9,
  },
  statValueSecondary: {
    color: '#333',
    fontWeight: 'bold',
  },
  statLabelSecondary: {
    color: '#666',
  },
  card: {
    margin: 20,
    marginTop: 16,
  },
  sectionTitle: {
    marginBottom: 16,
    fontWeight: 'bold',
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
  },
  alertCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  alertTitle: {
    marginLeft: 8,
    fontWeight: 'bold',
  },
  lowStockItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  stockChip: {
    fontSize: 12,
  },
  saleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  saleInfo: {
    flex: 1,
  },
  saleDate: {
    color: '#666',
    marginTop: 2,
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
    paddingVertical: 20,
  },
  viewAllButton: {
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

export default DashboardScreen;

