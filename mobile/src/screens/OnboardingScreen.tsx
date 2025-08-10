import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, TextInput, Button, Card, RadioButton, Snackbar } from 'react-native-paper';
import { Picker } from '@react-native-picker/picker';
import { useAuth } from '../contexts/AuthContext';
import { INDUSTRY_TEMPLATES, KENYAN_COUNTIES } from '@small-business-manager/shared';
import { posService } from '../services/posService';

const OnboardingScreen: React.FC = () => {
  const [businessName, setBusinessName] = useState('');
  const [industry, setIndustry] = useState('retail');
  const [country, setCountry] = useState('KE');
  const [county, setCounty] = useState('Nairobi');
  const [currency, setCurrency] = useState('KES');
  const [timezone, setTimezone] = useState('Africa/Nairobi');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showError, setShowError] = useState(false);
  const [step, setStep] = useState(1);

  const { setupBusiness, user } = useAuth();

  const handleNext = () => {
    if (step === 1) {
      if (!businessName.trim()) {
        setError('Please enter your business name');
        setShowError(true);
        return;
      }
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    }
  };

  const handleSetupBusiness = async () => {
    if (!businessName.trim()) {
      setError('Please enter your business name');
      setShowError(true);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const businessData = {
        name: businessName.trim(),
        industry,
        country,
        currency,
        timezone
      };

      const result = await setupBusiness(businessData);

      if (result.error) {
        setError(result.error);
        setShowError(true);
      } else if (result.business) {
        // Import sample products for the selected industry
        const template = INDUSTRY_TEMPLATES[industry as keyof typeof INDUSTRY_TEMPLATES];
        if (template && template.sample_products) {
          await posService.bulkImportProducts(
            result.business.id,
            template.sample_products.map(product => ({
              ...product,
              is_service: product.is_service || false
            }))
          );
        }
      }
    } catch (err) {
      setError('An unexpected error occurred');
      setShowError(true);
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <Card style={styles.card}>
      <Card.Content>
        <Text variant="headlineSmall" style={styles.cardTitle}>
          Welcome, {user?.name}!
        </Text>
        <Text variant="bodyLarge" style={styles.subtitle}>
          Let's set up your business
        </Text>

        <TextInput
          label="Business Name"
          value={businessName}
          onChangeText={setBusinessName}
          style={styles.input}
          mode="outlined"
          placeholder="e.g., Mama Jane's Shop"
        />

        <Text variant="titleMedium" style={styles.sectionTitle}>
          What type of business do you run?
        </Text>

        <RadioButton.Group onValueChange={setIndustry} value={industry}>
          {Object.entries(INDUSTRY_TEMPLATES).map(([key, template]) => (
            <View key={key} style={styles.radioItem}>
              <RadioButton value={key} />
              <View style={styles.radioContent}>
                <Text variant="bodyLarge">{template.name}</Text>
                <Text variant="bodySmall" style={styles.radioDescription}>
                  Sample products: {template.sample_products.slice(0, 3).map(p => p.name).join(', ')}
                </Text>
              </View>
            </View>
          ))}
        </RadioButton.Group>

        <Button
          mode="contained"
          onPress={handleNext}
          style={styles.button}
        >
          Next
        </Button>
      </Card.Content>
    </Card>
  );

  const renderStep2 = () => (
    <Card style={styles.card}>
      <Card.Content>
        <Text variant="headlineSmall" style={styles.cardTitle}>
          Location & Currency
        </Text>

        <Text variant="titleMedium" style={styles.sectionTitle}>
          Country
        </Text>
        <RadioButton.Group onValueChange={setCountry} value={country}>
          <View style={styles.radioItem}>
            <RadioButton value="KE" />
            <Text variant="bodyLarge">Kenya</Text>
          </View>
          <View style={styles.radioItem}>
            <RadioButton value="OTHER" />
            <Text variant="bodyLarge">Other (Global)</Text>
          </View>
        </RadioButton.Group>

        {country === 'KE' && (
          <>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              County
            </Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={county}
                onValueChange={setCounty}
                style={styles.picker}
              >
                {KENYAN_COUNTIES.map(countyName => (
                  <Picker.Item key={countyName} label={countyName} value={countyName} />
                ))}
              </Picker>
            </View>
          </>
        )}

        <Text variant="titleMedium" style={styles.sectionTitle}>
          Currency
        </Text>
        <RadioButton.Group onValueChange={setCurrency} value={currency}>
          <View style={styles.radioItem}>
            <RadioButton value="KES" />
            <Text variant="bodyLarge">Kenyan Shilling (KES)</Text>
          </View>
          <View style={styles.radioItem}>
            <RadioButton value="USD" />
            <Text variant="bodyLarge">US Dollar (USD)</Text>
          </View>
          <View style={styles.radioItem}>
            <RadioButton value="EUR" />
            <Text variant="bodyLarge">Euro (EUR)</Text>
          </View>
        </RadioButton.Group>

        <View style={styles.buttonRow}>
          <Button
            mode="outlined"
            onPress={() => setStep(1)}
            style={[styles.button, styles.backButton]}
          >
            Back
          </Button>
          <Button
            mode="contained"
            onPress={handleNext}
            style={[styles.button, styles.nextButton]}
          >
            Next
          </Button>
        </View>
      </Card.Content>
    </Card>
  );

  const renderStep3 = () => {
    const selectedTemplate = INDUSTRY_TEMPLATES[industry as keyof typeof INDUSTRY_TEMPLATES];
    
    return (
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="headlineSmall" style={styles.cardTitle}>
            Ready to Start!
          </Text>

          <View style={styles.summarySection}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Business Summary:
            </Text>
            <Text variant="bodyLarge">Name: {businessName}</Text>
            <Text variant="bodyLarge">Type: {selectedTemplate.name}</Text>
            <Text variant="bodyLarge">Location: {country === 'KE' ? `${county}, Kenya` : 'Global'}</Text>
            <Text variant="bodyLarge">Currency: {currency}</Text>
          </View>

          <View style={styles.summarySection}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              We'll set up sample products for you:
            </Text>
            {selectedTemplate.sample_products.map((product, index) => (
              <Text key={index} variant="bodyMedium" style={styles.productItem}>
                • {product.name} - {currency} {product.sale_price}
              </Text>
            ))}
          </View>

          <Text variant="bodyMedium" style={styles.note}>
            You can modify or add more products later from the main app.
          </Text>

          <View style={styles.buttonRow}>
            <Button
              mode="outlined"
              onPress={() => setStep(2)}
              style={[styles.button, styles.backButton]}
            >
              Back
            </Button>
            <Button
              mode="contained"
              onPress={handleSetupBusiness}
              loading={loading}
              disabled={loading}
              style={[styles.button, styles.nextButton]}
            >
              Complete Setup
            </Button>
          </View>
        </Card.Content>
      </Card>
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContainer}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.title}>
          Business Setup
        </Text>
        <Text variant="bodyLarge" style={styles.stepIndicator}>
          Step {step} of 3
        </Text>
      </View>

      {step === 1 && renderStep1()}
      {step === 2 && renderStep2()}
      {step === 3 && renderStep3()}

      <Snackbar
        visible={showError}
        onDismiss={() => setShowError(false)}
        duration={4000}
      >
        {error}
      </Snackbar>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 40,
  },
  title: {
    fontWeight: 'bold',
    color: '#2196F3',
  },
  stepIndicator: {
    marginTop: 8,
    color: '#666',
  },
  card: {
    marginBottom: 20,
  },
  cardTitle: {
    textAlign: 'center',
    marginBottom: 20,
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 20,
    color: '#666',
  },
  input: {
    marginBottom: 16,
  },
  sectionTitle: {
    marginTop: 16,
    marginBottom: 12,
    fontWeight: 'bold',
  },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  radioContent: {
    flex: 1,
    marginLeft: 8,
  },
  radioDescription: {
    color: '#666',
    marginTop: 2,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    marginBottom: 16,
  },
  picker: {
    height: 50,
  },
  button: {
    marginTop: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  backButton: {
    flex: 0.45,
  },
  nextButton: {
    flex: 0.45,
  },
  summarySection: {
    marginBottom: 16,
  },
  productItem: {
    marginLeft: 8,
    marginBottom: 4,
  },
  note: {
    fontStyle: 'italic',
    color: '#666',
    textAlign: 'center',
    marginTop: 16,
  },
});

export default OnboardingScreen;

