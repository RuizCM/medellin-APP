import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Linking,
  Alert,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';
import { ENDPOINTS } from '../constants/api';
import { Promotion, RedemptionCode } from '../types';

export default function PlaceDetailScreen({ route, navigation }: any) {
  const { place } = route.params;
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [codes, setCodes] = useState<Record<string, RedemptionCode>>({});
  const [loading, setLoading] = useState(true);
  const [generatingCode, setGeneratingCode] = useState('');

  useEffect(() => {
    loadPromotions();
  }, []);

  const loadPromotions = async () => {
    try {
      const response = await api.get(ENDPOINTS.PROMOTIONS.BY_PLACE(place.id));
      setPromotions(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const generateCode = async (promotionId: string) => {
    setGeneratingCode(promotionId);
    try {
      const userStr = await AsyncStorage.getItem('user');
      const user = JSON.parse(userStr!);
      const response = await api.post(ENDPOINTS.PROMOTIONS.REDEEM(promotionId), {
        userId: user.id,
      });
      setCodes(prev => ({ ...prev, [promotionId]: response.data }));
    } catch (error) {
      Alert.alert('Error', 'No se pudo generar el código');
    } finally {
      setGeneratingCode('');
    }
  };

  const openMaps = () => {
    Linking.openURL(`https://maps.google.com/?q=${place.lat},${place.lng}`);
  };

  const getPriceSymbol = (priceRange: string) => {
    const map: Record<string, string> = { bajo: '$', medio: '$$', alto: '$$$' };
    return map[priceRange] || priceRange;
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.name}>{place.name}</Text>
        <Text style={styles.category}>{place.category.toUpperCase()}</Text>
        <Text style={styles.price}>{getPriceSymbol(place.priceRange)}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Descripción</Text>
        <Text style={styles.description}>{place.description}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Horario</Text>
        <Text style={styles.text}>{place.schedule}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Ambiente</Text>
        <View style={styles.tags}>
          {place.ambiente?.map((a: string) => (
            <View key={a} style={styles.tag}>
              <Text style={styles.tagText}>{a}</Text>
            </View>
          ))}
        </View>
      </View>

      <TouchableOpacity style={styles.mapsButton} onPress={openMaps}>
        <Text style={styles.mapsButtonText}>Cómo llegar — Ver en Google Maps</Text>
      </TouchableOpacity>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Promociones activas</Text>
        {loading ? (
          <ActivityIndicator color="#1D6FA5" />
        ) : promotions.length === 0 ? (
          <Text style={styles.noPromos}>No hay promociones activas</Text>
        ) : (
          promotions.map(promo => (
            <View key={promo.id} style={styles.promoCard}>
              <Text style={styles.promoTitle}>{promo.title}</Text>
              <Text style={styles.promoDesc}>{promo.description}</Text>
              {codes[promo.id] ? (
                <View style={styles.codeBox}>
                  <Text style={styles.codeLabel}>Tu código:</Text>
                  <Text style={styles.code}>{codes[promo.id].code}</Text>
                  <Text style={styles.codeStatus}>
                    {codes[promo.id].status === 'redeemed' ? 'Ya redimido' : 'Pendiente de uso'}
                  </Text>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.redeemButton}
                  onPress={() => generateCode(promo.id)}
                  disabled={generatingCode === promo.id}
                >
                  {generatingCode === promo.id ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.redeemButtonText}>Obtener código</Text>
                  )}
                </TouchableOpacity>
              )}
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    backgroundColor: '#1D6FA5',
    padding: 24,
    paddingTop: 48,
  },
  name: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  category: { fontSize: 12, color: '#B5D4F4', marginTop: 4 },
  price: { fontSize: 18, color: '#fff', fontWeight: 'bold', marginTop: 4 },
  section: { backgroundColor: '#fff', margin: 12, borderRadius: 12, padding: 16 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#1A1A2E', marginBottom: 8 },
  description: { fontSize: 14, color: '#555', lineHeight: 22 },
  text: { fontSize: 14, color: '#555' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { backgroundColor: '#E6F1FB', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6 },
  tagText: { fontSize: 13, color: '#1D6FA5' },
  mapsButton: {
    backgroundColor: '#1D9E75',
    margin: 12,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  mapsButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  noPromos: { fontSize: 14, color: '#888', textAlign: 'center', padding: 16 },
  promoCard: {
    borderWidth: 1,
    borderColor: '#E6F1FB',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  promoTitle: { fontSize: 15, fontWeight: 'bold', color: '#1A1A2E', marginBottom: 4 },
  promoDesc: { fontSize: 13, color: '#555', marginBottom: 12 },
  redeemButton: {
    backgroundColor: '#1D6FA5',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  redeemButtonText: { color: '#fff', fontWeight: 'bold' },
  codeBox: { backgroundColor: '#E6F1FB', borderRadius: 8, padding: 12, alignItems: 'center' },
  codeLabel: { fontSize: 12, color: '#1D6FA5', marginBottom: 4 },
  code: { fontSize: 28, fontWeight: 'bold', color: '#1A1A2E', letterSpacing: 4 },
  codeStatus: { fontSize: 12, color: '#888', marginTop: 4 },
});