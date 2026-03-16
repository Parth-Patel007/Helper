import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/src/contexts/AuthContext';

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const COMMON_ALLERGIES = [
  'Penicillin',
  'Peanuts',
  'Shellfish',
  'Latex',
  'Bee stings',
  'Aspirin',
  'Ibuprofen',
];

export default function MedicalInfoScreen() {
  const router = useRouter();
  const { user, updateUser } = useAuth();

  const [bloodType, setBloodType] = useState(user?.medicalInfo?.bloodType || '');
  const [allergies, setAllergies] = useState<string[]>(user?.medicalInfo?.allergies || []);
  const [customAllergy, setCustomAllergy] = useState('');
  const [conditions, setConditions] = useState<string[]>(user?.medicalInfo?.conditions || []);
  const [customCondition, setCustomCondition] = useState('');
  const [notes, setNotes] = useState(user?.medicalInfo?.notes || '');
  const [isLoading, setIsLoading] = useState(false);

  const toggleAllergy = (allergy: string) => {
    if (allergies.includes(allergy)) {
      setAllergies(allergies.filter((a) => a !== allergy));
    } else {
      setAllergies([...allergies, allergy]);
    }
  };

  const addCustomAllergy = () => {
    if (customAllergy.trim() && !allergies.includes(customAllergy.trim())) {
      setAllergies([...allergies, customAllergy.trim()]);
      setCustomAllergy('');
    }
  };

  const removeAllergy = (allergy: string) => {
    setAllergies(allergies.filter((a) => a !== allergy));
  };

  const addCustomCondition = () => {
    if (customCondition.trim() && !conditions.includes(customCondition.trim())) {
      setConditions([...conditions, customCondition.trim()]);
      setCustomCondition('');
    }
  };

  const removeCondition = (condition: string) => {
    setConditions(conditions.filter((c) => c !== condition));
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      await updateUser({
        medicalInfo: {
          bloodType,
          allergies,
          conditions,
          notes,
        },
      });

      Alert.alert('Success', 'Medical information updated successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update medical information');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Medical Information</Text>
          <Text style={styles.subtitle}>
            This information is shared with helpers during emergencies
          </Text>
        </View>

        {/* Blood Type */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Blood Type</Text>
          <View style={styles.bloodTypeGrid}>
            {BLOOD_TYPES.map((type) => (
              <Pressable
                key={type}
                style={[
                  styles.bloodTypeButton,
                  bloodType === type && styles.bloodTypeButtonActive,
                ]}
                onPress={() => setBloodType(type)}
              >
                <Text
                  style={[
                    styles.bloodTypeText,
                    bloodType === type && styles.bloodTypeTextActive,
                  ]}
                >
                  {type}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Allergies */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Allergies</Text>
          <Text style={styles.sectionDesc}>Select common allergies or add custom ones</Text>
          
          <View style={styles.chipContainer}>
            {COMMON_ALLERGIES.map((allergy) => (
              <Pressable
                key={allergy}
                style={[
                  styles.chip,
                  allergies.includes(allergy) && styles.chipActive,
                ]}
                onPress={() => toggleAllergy(allergy)}
              >
                <Text
                  style={[
                    styles.chipText,
                    allergies.includes(allergy) && styles.chipTextActive,
                  ]}
                >
                  {allergy}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.inputRow}>
            <TextInput
              style={styles.inputFlex}
              placeholder="Add custom allergy"
              value={customAllergy}
              onChangeText={setCustomAllergy}
              onSubmitEditing={addCustomAllergy}
            />
            <Pressable style={styles.addButton} onPress={addCustomAllergy}>
              <Text style={styles.addButtonText}>+ Add</Text>
            </Pressable>
          </View>

          {allergies.filter((a) => !COMMON_ALLERGIES.includes(a)).length > 0 && (
            <View style={styles.customList}>
              <Text style={styles.customListTitle}>Custom Allergies:</Text>
              {allergies
                .filter((a) => !COMMON_ALLERGIES.includes(a))
                .map((allergy) => (
                  <View key={allergy} style={styles.customItem}>
                    <Text style={styles.customItemText}>{allergy}</Text>
                    <Pressable onPress={() => removeAllergy(allergy)}>
                      <Text style={styles.removeText}>✕</Text>
                    </Pressable>
                  </View>
                ))}
            </View>
          )}
        </View>

        {/* Medical Conditions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Medical Conditions</Text>
          <Text style={styles.sectionDesc}>
            List any chronic conditions or medical history
          </Text>

          <View style={styles.inputRow}>
            <TextInput
              style={styles.inputFlex}
              placeholder="Add medical condition"
              value={customCondition}
              onChangeText={setCustomCondition}
              onSubmitEditing={addCustomCondition}
            />
            <Pressable style={styles.addButton} onPress={addCustomCondition}>
              <Text style={styles.addButtonText}>+ Add</Text>
            </Pressable>
          </View>

          {conditions.length > 0 && (
            <View style={styles.customList}>
              {conditions.map((condition) => (
                <View key={condition} style={styles.customItem}>
                  <Text style={styles.customItemText}>{condition}</Text>
                  <Pressable onPress={() => removeCondition(condition)}>
                    <Text style={styles.removeText}>✕</Text>
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Additional Notes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Additional Medical Notes</Text>
          <TextInput
            style={styles.textArea}
            placeholder="Add any additional medical information (medications, devices, special needs, etc.)"
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Save Button */}
        <Pressable
          style={({ pressed }) => [
            styles.saveButton,
            pressed && styles.buttonPressed,
            isLoading && styles.buttonDisabled,
          ]}
          onPress={handleSave}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.saveButtonText}>Save Medical Information</Text>
          )}
        </Pressable>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  header: {
    paddingVertical: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  sectionDesc: {
    fontSize: 13,
    color: '#999',
    marginBottom: 12,
  },
  bloodTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  bloodTypeButton: {
    width: 70,
    height: 50,
    borderWidth: 2,
    borderColor: '#E5E5E5',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF',
  },
  bloodTypeButtonActive: {
    borderColor: '#FF3B30',
    backgroundColor: '#FFF5F5',
  },
  bloodTypeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  bloodTypeTextActive: {
    color: '#FF3B30',
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E5E5',
    backgroundColor: '#FFF',
  },
  chipActive: {
    borderColor: '#007AFF',
    backgroundColor: '#E8F4FF',
  },
  chipText: {
    fontSize: 14,
    color: '#666',
  },
  chipTextActive: {
    color: '#007AFF',
    fontWeight: '500',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  inputFlex: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
  },
  addButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
  },
  customList: {
    marginTop: 8,
  },
  customListTitle: {
    fontSize: 13,
    fontWeight: '500',
    color: '#666',
    marginBottom: 8,
  },
  customItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  customItemText: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  removeText: {
    fontSize: 18,
    color: '#FF3B30',
    fontWeight: 'bold',
    paddingHorizontal: 8,
  },
  textArea: {
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 12,
    padding: 16,
    fontSize: 14,
    minHeight: 100,
  },
  saveButton: {
    backgroundColor: '#34C759',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
  },
  buttonPressed: {
    opacity: 0.7,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  bottomSpacer: {
    height: 40,
  },
});
