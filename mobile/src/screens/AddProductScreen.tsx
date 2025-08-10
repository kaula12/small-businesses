import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Text, TextInput, Button, Card, Switch, Snackbar, RadioButton } from 'react-native-paper';
import { useAuth } from '../contexts/AuthContext';
import { posService } from '../services/posService';
import { UNITS_OF_MEASURE } from '@small-business-manager/shared';

const AddProductScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { business } = useAuth();
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [description, setDescription] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [salePrice, setSalePrice] = useState('');
  const [uom, setUom] = useState('piece');
  const [isService, setIsService] = useState(false);
  const [lowStockThreshold, setLowStockThreshold] = useState('5');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showError, setShowError] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSaveProduct = async () => {
    // Validation
    if (!name.trim()) {
      setError('Product name is required');
      setShowError(true);
      return;
    }

    if (!salePrice || parseFloat(salePrice) <= 0) {
      setError('Sale price must be greater than 0');
      setShowError(true);
      return;
    }

    if (!business) {
      setError('Business not found');
      setShowError(true);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const productData = {
        business_id: business.id,
        name: name.trim(),
        sku: sku.trim() || undefined,
        description: description.trim() || undefined,
        cost_price: parseFloat(costPrice) || 0,
        sale_price: parseFloat(salePrice),
        uom,
        is_service: isService,
        low_stock_threshold: parseInt(lowStockThreshold) || 5
      };

      const { product, error: createError } = await posService.createProduct(productData);

      if (createError) {
        setError(createError);
        setShowError(true);
        return;
      }

      setShowSuccess(true);
      
      // Reset form
      setName('');
      setSku('');
      setDescription('');
      setCostPrice('');
      setSalePrice('');
      setUom('piece');
      setIsService(false);
      setLowStockThreshold('5');

      // Navigate back after success
      setTimeout(() => {
        navigation.goBack();
      }, 1500);

    } catch (error) {
      console.error('Save product error:', error);
      setError('Failed to save product');
      setShowError(true);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: string) => {
    const num = parseFloat(amount);
    return isNaN(num) ? '0' : `${business?.currency || 'KES'} ${num.toLocaleString()}`;
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.content}>
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleLarge" style={styles.title}>
              Add New Product
            </Text>

            {/* Basic Information */}
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Basic Information
            </Text>

            <TextInput
              label="Product Name *"
              value={name}
              onChangeText={setName}
              style={styles.input}
              mode="outlined"
              placeholder="e.g., Bread, Hair Cut, Consultation"
            />

            <TextInput
              label="SKU (Optional)"
              value={sku}
              onChangeText={setSku}
              style={styles.input}
              mode="outlined"
              placeholder="e.g., BREAD001"
            />

            <TextInput
              label="Description (Optional)"
              value={description}
              onChangeText={setDescription}
              style={styles.input}
              mode="outlined"
              multiline
              numberOfLines={3}
              placeholder="Brief description of the product or service"
            />

            {/* Product Type */}
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Product Type
            </Text>

            <View style={styles.switchRow}>
              <Text variant="bodyLarge">This is a service (not a physical product)</Text>
              <Switch
                value={isService}
                onValueChange={setIsService}
              />
            </View>

            {/* Pricing */}
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Pricing
            </Text>

            <TextInput
              label="Cost Price (Optional)"
              value={costPrice}
              onChangeText={setCostPrice}
              style={styles.input}
              mode="outlined"
              keyboardType="numeric"
              placeholder="0"
              right={<TextInput.Affix text={business?.currency || 'KES'} />}
            />

            <TextInput
              label="Sale Price *"
              value={salePrice}
              onChangeText={setSalePrice}
              style={styles.input}
              mode="outlined"
              keyboardType="numeric"
              placeholder="0"
              right={<TextInput.Affix text={business?.currency || 'KES'} />}
            />

            {salePrice && (
              <Text variant="bodyMedium" style={styles.pricePreview}>
                Sale Price: {formatCurrency(salePrice)}
              </Text>
            )}

            {/* Unit of Measure */}
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Unit of Measure
            </Text>

            <RadioButton.Group onValueChange={setUom} value={uom}>
              <View style={styles.uomGrid}>
                {UNITS_OF_MEASURE.slice(0, 8).map((unit) => (
                  <View key={unit} style={styles.uomOption}>
                    <RadioButton value={unit} />
                    <Text variant="bodyMedium">{unit}</Text>
                  </View>
                ))}
              </View>
            </RadioButton.Group>

            {/* Stock Management (only for physical products) */}
            {!isService && (
              <>
                <Text variant="titleMedium" style={styles.sectionTitle}>
                  Stock Management
                </Text>

                <TextInput
                  label="Low Stock Alert Threshold"
                  value={lowStockThreshold}
                  onChangeText={setLowStockThreshold}
                  style={styles.input}
                  mode="outlined"
                  keyboardType="numeric"
                  placeholder="5"
                  helperText="You'll be alerted when stock falls below this number"
                />
              </>
            )}

            {/* Save Button */}
            <Button
              mode="contained"
              onPress={handleSaveProduct}
              loading={loading}
              disabled={loading}
              style={styles.saveButton}
              icon="check"
            >
              Save Product
            </Button>
          </Card.Content>
        </Card>
      </ScrollView>

      {/* Success Snackbar */}
      <Snackbar
        visible={showSuccess}
        onDismiss={() => setShowSuccess(false)}
        duration={1500}
        style={styles.successSnackbar}
      >
        Product saved successfully! 🎉
      </Snackbar>

      {/* Error Snackbar */}
      <Snackbar
        visible={showError}
        onDismiss={() => setShowError(false)}
        duration={4000}
      >
        {error}
      </Snackbar>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
  },
  card: {
    margin: 16,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 12,
    color: '#2196F3',
  },
  input: {
    marginBottom: 16,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  pricePreview: {
    textAlign: 'center',
    color: '#2196F3',
    fontWeight: 'bold',
    marginBottom: 16,
  },
  uomGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  uomOption: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '50%',
    marginBottom: 8,
  },
  saveButton: {
    marginTop: 20,
    paddingVertical: 8,
  },
  successSnackbar: {
    backgroundColor: '#4CAF50',
  },
});

export default AddProductScreen;

