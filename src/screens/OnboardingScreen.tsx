import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';
import { ENDPOINTS } from '../constants/api';

const BUDGETS = ['bajo', 'medio', 'alto'];
const PLACE_TYPES = ['restaurante', 'hotel', 'bar/discoteca'];
const AMBIENTES = ['familiar', 'romántico', 'rumbero', 'tranquilo'];

export default function OnboardingScreen({ navigation }: any) {
  const [budget, setBudget] = useState('');
  const [placeTypes, setPlaceTypes] = useState<string[]>([]);
  const [ambientes, setAmbientes] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const toggleItem = (item: string, list: string[], setList: Function) => {
    if (list.includes(item)) {
      setList(list.filter(i => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const handleSave = async () => {
    if (!budget || placeTypes.length === 0 || ambientes.length === 0) {
      Alert.alert('Error', 'Por favor completa todas las preferencias');
      return;
    }
    setLoading(true);
    try {
      const userStr = await AsyncStorage.getItem('user');
      const user = JSON.parse(userStr!);
      await api.post(ENDPOINTS.USERS.PREFERENCES(user.id), {
        budget,
        placeType: placeTypes,
        ambiente: ambientes,
      });
      navigation.replace('Home');
    } catch (error) {
      Alert.alert('Error', 'No se pudieron guardar las preferencias');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Cuéntanos tus gustos</Text>
      <Text style={styles.subtitle}>Te ayudaremos a encontrar los mejores lugares</Text>

      <Text style={styles.sectionTitle}>Presupuesto</Text>
      <View style={styles.row}>
        {BUDGETS.map(b => (
          <TouchableOpacity
            key={b}
            style={[styles.chip, budget === b && styles.chipSelected]}
            onPress={() => setBudget(b)}
          >
            <Text style={[styles.chipText, budget === b && styles.chipTextSelected]}>
              {b.charAt(0).toUpperCase() + b.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Tipo de lugar</Text>
      <View style={styles.row}>
        {PLACE_TYPES.map(pt => (
          <TouchableOpacity
            key={pt}
            style={[styles.chip, placeTypes.includes(pt) && styles.chipSelected]}
            onPress={() => toggleItem(pt, placeTypes, setPlaceTypes)}
          >
            <Text style={[styles.chipText, placeTypes.includes(pt) && styles.chipTextSelected]}>
              {pt.charAt(0).toUpperCase() + pt.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Ambiente</Text>
      <View style={styles.row}>
        {AMBIENTES.map(a => (
          <TouchableOpacity
            key={a}
            style={[styles.chip, ambientes.includes(a) && styles.chipSelected]}
            onPress={() => toggleItem(a, ambientes, setAmbientes)}
          >
            <Text style={[styles.chipText, ambientes.includes(a) && styles.chipTextSelected]}>
              {a.charAt(0).toUpperCase() + a.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={handleSave}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Ver recomendaciones</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: '#fff',
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1D6FA5',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    marginTop: 16,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderColor: '#1D6FA5',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  chipSelected: {
    backgroundColor: '#1D6FA5',
  },
  chipText: {
    color: '#1D6FA5',
    fontSize: 14,
  },
  chipTextSelected: {
    color: '#fff',
  },
  button: {
    backgroundColor: '#1D6FA5',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 32,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});