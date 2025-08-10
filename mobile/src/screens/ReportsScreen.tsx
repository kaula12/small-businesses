import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card, Button } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';

const ReportsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleLarge" style={styles.title}>
            Reports & Analytics
          </Text>
          <Text variant="bodyMedium" style={styles.subtitle}>
            Coming soon! This will include:
          </Text>
          
          <View style={styles.featureList}>
            <View style={styles.featureItem}>
              <Icon name="assessment" size={24} color="#2196F3" />
              <Text variant="bodyLarge" style={styles.featureText}>
                Sales Reports (Daily, Weekly, Monthly)
              </Text>
            </View>
            
            <View style={styles.featureItem}>
              <Icon name="account-balance" size={24} color="#2196F3" />
              <Text variant="bodyLarge" style={styles.featureText}>
                Profit & Loss Statements
              </Text>
            </View>
            
            <View style={styles.featureItem}>
              <Icon name="inventory" size={24} color="#2196F3" />
              <Text variant="bodyLarge" style={styles.featureText}>
                Stock Aging Reports
              </Text>
            </View>
            
            <View style={styles.featureItem}>
              <Icon name="receipt" size={24} color="#2196F3" />
              <Text variant="bodyLarge" style={styles.featureText}>
                KRA-Ready VAT Reports
              </Text>
            </View>
            
            <View style={styles.featureItem}>
              <Icon name="file-download" size={24} color="#2196F3" />
              <Text variant="bodyLarge" style={styles.featureText}>
                PDF/CSV Export
              </Text>
            </View>
          </View>

          <Button
            mode="outlined"
            onPress={() => navigation.navigate('Expenses')}
            style={styles.button}
            icon="receipt-long"
          >
            View Expenses
          </Button>
        </Card.Content>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  card: {
    margin: 16,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    color: '#666',
    marginBottom: 20,
  },
  featureList: {
    marginBottom: 20,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureText: {
    marginLeft: 12,
    flex: 1,
  },
  button: {
    marginTop: 10,
  },
});

export default ReportsScreen;

