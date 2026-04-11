import { authService } from '../services/auth.service';
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Linking,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';
import { ENDPOINTS } from '../constants/api';
import { Place } from '../types';

export default function HomeScreen({ navigation, onLogout }: any) {
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    loadRecommendations();
  }, []);

  const loadRecommendations = async () => {
    try {
      const userStr = await AsyncStorage.getItem('user');
      const user = JSON.parse(userStr!);
      setUserName(user.name.split(' ')[0]);
      const response = await api.get(ENDPOINTS.RECOMMENDATIONS.BY_USER(user.id));
      setPlaces(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await authService.logout();
    onLogout();
  };

  const openMaps = (lat: number, lng: number) => {
    Linking.openURL(`https://maps.google.com/?q=${lat},${lng}`);
  };

  const getPriceSymbol = (priceRange: string) => {
    const map: Record<string, string> = { bajo: '$', medio: '$$', alto: '$$$' };
    return map[priceRange] || priceRange;
  };

  const renderPlace = ({ item }: { item: Place }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('PlaceDetail', { place: item })}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.placeName}>{item.name}</Text>
        <Text style={styles.priceRange}>{getPriceSymbol(item.priceRange)}</Text>
      </View>
      <Text style={styles.category}>{item.category.toUpperCase()}</Text>
      <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
      <Text style={styles.schedule}>{item.schedule}</Text>
      <View style={styles.cardFooter}>
        <View style={styles.tags}>
          {item.ambiente?.slice(0, 2).map(a => (
            <View key={a} style={styles.tag}>
              <Text style={styles.tagText}>{a}</Text>
            </View>
          ))}
        </View>
        <TouchableOpacity onPress={() => openMaps(item.lat, item.lng)}>
          <Text style={styles.mapsLink}>Ver en Maps</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#1D6FA5" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
  <View>
    <Text style={styles.greeting}>Hola, {userName}</Text>
    <Text style={styles.headerSubtitle}>Lugares recomendados para ti</Text>
  </View>
    <TouchableOpacity onPress={handleLogout}>
      <Text style={styles.logoutText}>Salir</Text>
    </TouchableOpacity>
  </View>
      <FlatList
        data={places}
        keyExtractor={item => item.id}
        renderItem={renderPlace}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    backgroundColor: '#1D6FA5',
    padding: 24,
    paddingTop: 48,
  },
  greeting: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  headerSubtitle: { fontSize: 14, color: '#B5D4F4', marginTop: 4 },
  list: { padding: 16, gap: 12 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  placeName: { fontSize: 18, fontWeight: 'bold', color: '#1A1A2E', flex: 1 },
  priceRange: { fontSize: 16, color: '#1D6FA5', fontWeight: 'bold' },
  category: { fontSize: 11, color: '#888', marginTop: 2, marginBottom: 8 },
  description: { fontSize: 14, color: '#555', lineHeight: 20, marginBottom: 8 },
  logoutText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  schedule: { fontSize: 12, color: '#888', marginBottom: 12 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tags: { flexDirection: 'row', gap: 6 },
  tag: { backgroundColor: '#E6F1FB', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  tagText: { fontSize: 12, color: '#1D6FA5' },
  mapsLink: { fontSize: 14, color: '#1D6FA5', fontWeight: 'bold' },
});