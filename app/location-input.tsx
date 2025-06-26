import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ScrollView,
} from 'react-native';
import MapView, { Polygon, Marker, LatLng, Region } from 'react-native-maps';
import * as Location from 'expo-location';
import { MapPin, Search, Upload, Navigation, CircleCheck as CheckCircle, CreditCard as Edit3 } from 'lucide-react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { router } from 'expo-router';
import { apiService } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';

export default function LocationInputPage() {
  const { language } = useLanguage();
  const [currentLocation, setCurrentLocation] = useState<Region | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<LatLng | null>(null);
  const [searchText, setSearchText] = useState('');
  const [inputMethod, setInputMethod] = useState<'gps' | 'search' | 'draw' | 'upload'>('gps');
  const [farmBoundary, setFarmBoundary] = useState<LatLng[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const { userId } = useAuth();

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          language === 'ta' ? 'அனுமதி தேவை' : 'Permission Required',
          language === 'ta' 
            ? 'இடம் அணுக அனுமதி தேவை' 
            : 'Location permission is required'
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setCurrentLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      });
      setSelectedLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
    } catch (error) {
      console.error('Error getting location:', error);
    }
  };

  const handleMapPress = (event: { nativeEvent: { coordinate: LatLng } }) => {
    if (isDrawing) {
      const coordinate = event.nativeEvent.coordinate;
      setFarmBoundary(prev => [...prev, coordinate]);
    } else {
      setSelectedLocation(event.nativeEvent.coordinate);
    }
  };

  const handleSearch = async () => {
    if (!searchText.trim()) return;
    
    try {
      // Mock search - replace with actual geocoding service
      const mockResults = [
        {
          name: 'Tiruvallur Village',
          latitude: 13.1443,
          longitude: 79.9083,
        }
      ];
      
      if (mockResults.length > 0) {
        const result = mockResults[0];
        setSelectedLocation({
          latitude: result.latitude,
          longitude: result.longitude,
        });
        setCurrentLocation({
          latitude: result.latitude,
          longitude: result.longitude,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        });
      }
    } catch (error) {
      Alert.alert(
        language === 'ta' ? 'பிழை' : 'Error',
        language === 'ta' ? 'தேடல் தோல்வி' : 'Search failed'
      );
    }
  };

  const toggleDrawing = () => {
    setIsDrawing(!isDrawing);
    if (!isDrawing) {
      setFarmBoundary([]);
    }
  };

  const confirmLocation = async () => {
    if (!selectedLocation) {
      Alert.alert(
        language === 'ta' ? 'பிழை' : 'Error',
        language === 'ta' ? 'இடம் தேர்ந்தெடுக்கவும்' : 'Please select a location'
      );
      return;
    }

    try {
      // Get land details from TNGIS API (now also stores in DB)
      const result = await apiService.getLandDetails(
        selectedLocation.latitude,
        selectedLocation.longitude
      );

      if (result.stored && userId) {
        // Store lat/lon under userId
        await apiService.saveUserLocation(userId, selectedLocation.latitude, selectedLocation.longitude);
        Alert.alert(
          language === 'ta' ? 'வெற்றி' : 'Success',
          language === 'ta' ? 'தரவு வெற்றிகரமாக சேமிக்கப்பட்டது' : 'Data stored successfully',
          [
            {
              text: language === 'ta' ? 'சரி' : 'OK',
              onPress: () => router.push('/(tabs)/farm-map')
            }
          ]
        );
      } else {
        Alert.alert(
          language === 'ta' ? 'பிழை' : 'Error',
          language === 'ta' ? 'தரவு சேமிக்க முடியவில்லை' : 'Failed to store data',
          [
            {
              text: language === 'ta' ? 'சரி' : 'OK',
              onPress: () => router.push('/(tabs)/farm-map')
            }
          ]
        );
      }
    } catch (error) {
      Alert.alert(
        language === 'ta' ? 'பிழை' : 'Error',
        language === 'ta' ? 'தரவு சேமிக்க முடியவில்லை' : 'Failed to store data',
        [
          {
            text: language === 'ta' ? 'சரி' : 'OK',
            onPress: () => router.push('/(tabs)/farm-map')
          }
        ]
      );
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {language === 'ta' ? 'பண்ணை இடம்' : 'Farm Location'}
        </Text>
      </View>

      {/* Input Methods */}
      <ScrollView
        horizontal
        style={styles.inputMethods}
        showsHorizontalScrollIndicator={false}
      >
        <TouchableOpacity
          style={[
            styles.methodButton,
            inputMethod === 'gps' && styles.methodButtonActive,
          ]}
          onPress={() => setInputMethod('gps')}
        >
          <Navigation size={16} color={inputMethod === 'gps' ? '#ffffff' : '#64748b'} />
          <Text
            style={[
              styles.methodText,
              inputMethod === 'gps' && styles.methodTextActive,
            ]}
          >
            {language === 'ta' ? 'GPS' : 'GPS'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.methodButton,
            inputMethod === 'search' && styles.methodButtonActive,
          ]}
          onPress={() => setInputMethod('search')}
        >
          <Search size={16} color={inputMethod === 'search' ? '#ffffff' : '#64748b'} />
          <Text
            style={[
              styles.methodText,
              inputMethod === 'search' && styles.methodTextActive,
            ]}
          >
            {language === 'ta' ? 'தேடல்' : 'Search'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.methodButton,
            inputMethod === 'draw' && styles.methodButtonActive,
          ]}
          onPress={() => setInputMethod('draw')}
        >
          <Edit3 size={16} color={inputMethod === 'draw' ? '#ffffff' : '#64748b'} />
          <Text
            style={[
              styles.methodText,
              inputMethod === 'draw' && styles.methodTextActive,
            ]}
          >
            {language === 'ta' ? 'வரைய' : 'Draw'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.methodButton,
            inputMethod === 'upload' && styles.methodButtonActive,
          ]}
          onPress={() => setInputMethod('upload')}
        >
          <Upload size={16} color={inputMethod === 'upload' ? '#ffffff' : '#64748b'} />
          <Text
            style={[
              styles.methodText,
              inputMethod === 'upload' && styles.methodTextActive,
            ]}
          >
            {language === 'ta' ? 'பதிவேற்று' : 'Upload'}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Search Bar (when search method is selected) */}
      {inputMethod === 'search' && (
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder={
              language === 'ta' ? 'கிராமம் அல்லது இடம் தேடுங்கள்' : 'Search village or location'
            }
            value={searchText}
            onChangeText={setSearchText}
            onSubmitEditing={handleSearch}
          />
          <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
            <Search size={20} color="#ffffff" />
          </TouchableOpacity>
        </View>
      )}

      {/* Map */}
      <View style={styles.mapContainer}>
        {currentLocation && (
          <MapView
            style={styles.map}
            region={currentLocation}
            onPress={handleMapPress}
            mapType="satellite"
          >
            {selectedLocation && (
              <Marker
                coordinate={selectedLocation}
                title={language === 'ta' ? 'தேர்ந்தெடுக்கப்பட்ட இடம்' : 'Selected Location'}
              />
            )}
            
            {farmBoundary.length > 2 && (
              <Polygon
                coordinates={farmBoundary}
                strokeColor="#22c55e"
                strokeWidth={3}
                fillColor="rgba(34, 197, 94, 0.2)"
              />
            )}
          </MapView>
        )}
        
        {/* Drawing Instructions */}
        {inputMethod === 'draw' && (
          <View style={styles.drawingInstructions}>
            <Text style={styles.instructionText}>
              {isDrawing
                ? (language === 'ta' 
                    ? 'வரைபடத்தில் தொட்டு எல்லையை வரையுங்கள்' 
                    : 'Tap on map to draw boundary')
                : (language === 'ta' 
                    ? 'வரைய தொடங்க பொத்தானை அழுத்துங்கள்' 
                    : 'Press button to start drawing')
              }
            </Text>
            <TouchableOpacity
              style={[styles.drawButton, isDrawing && styles.drawButtonActive]}
              onPress={toggleDrawing}
            >
              <Edit3 size={16} color={isDrawing ? '#ffffff' : '#22c55e'} />
              <Text style={[styles.drawButtonText, isDrawing && styles.drawButtonTextActive]}>
                {isDrawing
                  ? (language === 'ta' ? 'வரைதல் நிறுத்து' : 'Stop Drawing')
                  : (language === 'ta' ? 'வரைய தொடங்கு' : 'Start Drawing')
                }
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Location Info */}
      {selectedLocation && (
        <View style={styles.locationInfo}>
          <Text style={styles.locationTitle}>
            {language === 'ta' ? 'தேர்ந்தெடுக்கப்பட்ட இடம்' : 'Selected Location'}
          </Text>
          <Text style={styles.locationCoords}>
            {language === 'ta' ? 'அட்சரேகை: ' : 'Latitude: '}
            {selectedLocation.latitude?.toFixed(6)}
          </Text>
          <Text style={styles.locationCoords}>
            {language === 'ta' ? 'தீர்க்கரேகை: ' : 'Longitude: '}
            {selectedLocation.longitude?.toFixed(6)}
          </Text>
          {farmBoundary.length > 0 && (
            <Text style={styles.locationCoords}>
              {language === 'ta' ? 'எல்லை புள்ளிகள்: ' : 'Boundary Points: '}
              {farmBoundary.length}
            </Text>
          )}
        </View>
      )}

      {/* Confirm Button */}
      <TouchableOpacity style={styles.confirmButton} onPress={confirmLocation}>
        <CheckCircle size={20} color="#ffffff" />
        <Text style={styles.confirmButtonText}>
          {language === 'ta' ? 'இடம் உறுதிப்படுத்து' : 'Confirm Location'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: '#22c55e',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 20,
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  inputMethods: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  methodButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    gap: 6,
  },
  methodButtonActive: {
    backgroundColor: '#22c55e',
    borderColor: '#22c55e',
  },
  methodText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
  },
  methodTextActive: {
    color: '#ffffff',
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    fontSize: 16,
  },
  searchButton: {
    backgroundColor: '#22c55e',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapContainer: {
    flex: 1,
    margin: 16,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  drawingInstructions: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  instructionText: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 8,
  },
  drawButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#22c55e',
    gap: 4,
  },
  drawButtonActive: {
    backgroundColor: '#22c55e',
  },
  drawButtonText: {
    fontSize: 12,
    color: '#22c55e',
    fontWeight: '500',
  },
  drawButtonTextActive: {
    color: '#ffffff',
  },
  locationInfo: {
    backgroundColor: '#ffffff',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  locationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  locationCoords: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 4,
  },
  confirmButton: {
    backgroundColor: '#22c55e',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    margin: 16,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  confirmButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});