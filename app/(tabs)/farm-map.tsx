import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import MapView, { Polygon, Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import {
  Layers,
  Satellite,
  Map as MapIcon,
  ZoomIn,
  ZoomOut,
  Download,
  Eye,
  EyeOff,
} from 'lucide-react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { apiService } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { useFocusEffect } from '@react-navigation/native';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
dayjs.extend(relativeTime);

export default function FarmMapPage() {
  const { language } = useLanguage();
  const [mapType, setMapType] = useState('satellite');
  const [visibleLayers, setVisibleLayers] = useState({
    ndvi: true,
    soil: false,
    boundary: true,
    hotspots: true,
  });
  const [boundaries, setBoundaries] = useState<Array<Array<{ latitude: number; longitude: number }>>>([]);
  const { userId, updateLocation } = useAuth();
  const [farmCenter, setFarmCenter] = useState<{
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  // Update indices type to include all possible backend fields
  const [indices, setIndices] = useState<{
    ndvi?: number;
    ndwi?: number;
    bsi?: number;
    nmdi?: number;
    erosion_risk_index?: number;
    salinity_index_si1?: number;
    slope?: number;
    summary?: any;
    recommendations?: string[];
    [key: string]: any;
  } | null>(null);

  const toggleLayer = (layerName: 'ndvi' | 'soil' | 'boundary' | 'hotspots') => {
    setVisibleLayers(prev => ({
      ...prev,
      [layerName]: !prev[layerName],
    }));
  };

  const getMarkerColor = (type: string) => {
    switch (type) {
      case 'high_ndvi':
        return '#22c55e';
      case 'low_ndvi':
        return '#ef4444';
      default:
        return '#3b82f6';
    }
  };

  // Helper: Calculate area in acres from boundary (lat/lng array)
  function calculatePolygonArea(coords: Array<{ latitude: number; longitude: number }>): number {
    if (!coords || coords.length < 3) return 0;
    // Use the Shoelace formula, convert degrees to radians and meters
    const R = 6378137; // Earth radius in meters
    let area = 0;
    for (let i = 0; i < coords.length; i++) {
      const { latitude: lat1, longitude: lon1 } = coords[i];
      const { latitude: lat2, longitude: lon2 } = coords[(i + 1) % coords.length];
      area += (deg2rad(lon2) - deg2rad(lon1)) * (2 + Math.sin(deg2rad(lat1)) + Math.sin(deg2rad(lat2)));
    }
    area = area * R * R / 2;
    area = Math.abs(area); // in m^2
    return area / 4046.86; // convert to acres
  }
  function deg2rad(deg: number) {
    return deg * Math.PI / 180;
  }

  useFocusEffect(
    React.useCallback(() => {
      if (userId) {
        setIsLoading(true);
        apiService.getMapDataForUser(userId).then(async (res) => {
          setBoundaries(res.boundary ? [res.boundary] : []);
          let farmLocation = { latitude: 10.8248, longitude: 78.7411 };
          let area = 0;
          if (res.boundary && res.boundary.length > 2) {
            area = calculatePolygonArea(res.boundary);
          }
          if (res.landDetails && res.landDetails.centroid) {
            const [latStr, lonStr] = res.landDetails.centroid.split(',');
            const lat = parseFloat(latStr);
            const lon = parseFloat(lonStr);
            if (!isNaN(lat) && !isNaN(lon)) {
              farmLocation = { latitude: lat, longitude: lon };
              setFarmCenter({
                ...farmLocation,
                latitudeDelta: 0.001,
                longitudeDelta: 0.001,
              });
            } else {
              setFarmCenter({
                latitude: 10.8248,
                longitude: 78.7411,
                latitudeDelta: 0.001,
                longitudeDelta: 0.001,
              });
            }
          } else {
            setFarmCenter({
              latitude: 10.8248,
              longitude: 78.7411,
              latitudeDelta: 0.001,
              longitudeDelta: 0.001,
            });
          }
          // Fetch indices from backend
          if (res.boundary && res.boundary.length > 2) {
            try {
              const ndviRes = await apiService.getNdvi(userId, res.boundary);
              setIndices(ndviRes);
              // Store all indices in AuthContext
              updateLocation({
                taluk_name: res.landDetails?.taluk_name,
                taluk_tamil_name: res.landDetails?.taluk_tamil_name,
                district: res.landDetails?.district_name,
                boundary: res.boundary,
                location: farmLocation,
                area: area,
                ndvi: ndviRes?.ndvi,
                ndwi: ndviRes?.ndwi,
                bsi: ndviRes?.bsi,
                // Store all additional indices from result
                ...ndviRes
              });
            } catch (e) {
              setIndices(null);
            }
          } else {
            setIndices(null);
          }
          setLastUpdated(res.updatedAt ? new Date(res.updatedAt) : new Date());
          setIsLoading(false);
        });
      }
    }, [userId])
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {language === 'ta' ? 'பண்ணை வரைபடம்' : 'Farm Map'}
        </Text>
        <TouchableOpacity
          style={styles.mapTypeButton}
          onPress={() => setMapType(mapType === 'satellite' ? 'standard' : 'satellite')}
        >
          {mapType === 'satellite' ? (
            <MapIcon size={20} color="#ffffff" />
          ) : (
            <Satellite size={20} color="#ffffff" />
          )}
        </TouchableOpacity>
      </View>

      {/* Map */}
      {!isLoading && farmCenter && (
        <MapView
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          region={farmCenter}
          mapType={mapType as any}
        >
          {/* Render all boundaries */}
          {visibleLayers.boundary &&
            boundaries.map((boundary, idx) => (
              <Polygon
                key={idx}
                coordinates={boundary}
                strokeColor="#22c55e"
                strokeWidth={3}
                fillColor="rgba(34, 197, 94, 0.2)"
              />
            ))}
          {/* NDVI Score Marker at boundary centroid */}
          {visibleLayers.ndvi && boundaries[0] && boundaries[0].length > 2 && typeof indices?.ndvi === 'number' && (
            <Marker coordinate={getCentroid(boundaries[0])} anchor={{x:0.5, y:0.5}}>
              <View style={styles.ndviMarker}>
                <Text style={styles.ndviMarkerLabel}>NDVI</Text>
                <Text style={styles.ndviMarkerValue}>{indices.ndvi.toFixed(3)}</Text>
              </View>
            </Marker>
          )}
        </MapView>
      )}
      {/* NDVI Score Overlay */}
      {isLoading && (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text>{language === 'ta' ? 'வரைபடம் ஏற்றப்படுகிறது...' : 'Loading map...'}</Text>
        </View>
      )}

      {/* Layer Controls */}
      <ScrollView
        horizontal
        style={styles.layerControls}
        showsHorizontalScrollIndicator={false}
      >
        <TouchableOpacity
          style={[
            styles.layerButton,
            visibleLayers.ndvi && styles.layerButtonActive,
          ]}
          onPress={() => toggleLayer('ndvi')}
        >
          <View style={[styles.layerIndicator, { backgroundColor: '#22c55e' }]} />
          <Text style={styles.layerText}>
            {language === 'ta' ? 'NDVI' : 'NDVI'}
          </Text>
          {visibleLayers.ndvi ? (
            <Eye size={14} color="#22c55e" />
          ) : (
            <EyeOff size={14} color="#64748b" />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.layerButton,
            visibleLayers.soil && styles.layerButtonActive,
          ]}
          onPress={() => toggleLayer('soil')}
        >
          <View style={[styles.layerIndicator, { backgroundColor: '#8b5cf6' }]} />
          <Text style={styles.layerText}>
            {language === 'ta' ? 'மண்' : 'Soil'}
          </Text>
          {visibleLayers.soil ? (
            <Eye size={14} color="#8b5cf6" />
          ) : (
            <EyeOff size={14} color="#64748b" />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.layerButton,
            visibleLayers.boundary && styles.layerButtonActive,
          ]}
          onPress={() => toggleLayer('boundary')}
        >
          <View style={[styles.layerIndicator, { backgroundColor: '#3b82f6' }]} />
          <Text style={styles.layerText}>
            {language === 'ta' ? 'எல்லை' : 'Boundary'}
          </Text>
          {visibleLayers.boundary ? (
            <Eye size={14} color="#3b82f6" />
          ) : (
            <EyeOff size={14} color="#64748b" />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.layerButton,
            visibleLayers.hotspots && styles.layerButtonActive,
          ]}
          onPress={() => toggleLayer('hotspots')}
        >
          <View style={[styles.layerIndicator, { backgroundColor: '#f59e0b' }]} />
          <Text style={styles.layerText}>
            {language === 'ta' ? 'முக்கிய பகுதிகள்' : 'Hotspots'}
          </Text>
          {visibleLayers.hotspots ? (
            <Eye size={14} color="#f59e0b" />
          ) : (
            <EyeOff size={14} color="#64748b" />
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* Map Info Panel */}
      <View style={styles.infoPanel}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>
            {language === 'ta' ? 'பண்ணை பரப்பளவு:' : 'Farm Area:'}
          </Text>
          <Text style={styles.infoValue}>
            {boundaries[0] && boundaries[0].length > 2
              ? `${calculatePolygonArea(boundaries[0]).toFixed(2)} acres`
              : language === 'ta' ? 'தகவல் இல்லை' : 'N/A'}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>
            {language === 'ta' ? 'சராசரி NDVI:' : 'Average NDVI:'}
          </Text>
          <Text style={[styles.infoValue, { color: '#22c55e' }]}>
            {indices && typeof indices.ndvi === 'number' ? indices.ndvi.toFixed(3) : (language === 'ta' ? 'தகவல் இல்லை' : 'N/A')}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>
            {language === 'ta' ? 'NDWI (நீர்த்தன்மை):' : 'NDWI (Moisture):'}
          </Text>
          <Text style={[styles.infoValue, { color: '#0ea5e9' }]}>
            {indices && typeof indices.ndwi === 'number' ? indices.ndwi.toFixed(3) : (language === 'ta' ? 'தகவல் இல்லை' : 'N/A')}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>
            {language === 'ta' ? 'BSI (மண் வெளிப்பாடு):' : 'BSI (Bare Soil):'}
          </Text>
          <Text style={[styles.infoValue, { color: '#f59e42' }]}>
            {indices && typeof indices.bsi === 'number' ? indices.bsi.toFixed(3) : (language === 'ta' ? 'தகவல் இல்லை' : 'N/A')}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>NMDI:</Text>
          <Text style={[styles.infoValue, { color: '#0ea5e9' }]}>
            {indices && typeof indices.nmdi === 'number' ? indices.nmdi.toFixed(3) : (language === 'ta' ? 'தகவல் இல்லை' : 'N/A')}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Erosion Risk Index:</Text>
          <Text style={[styles.infoValue, { color: '#f59e42' }]}>
            {indices && typeof indices.erosion_risk_index === 'number' ? indices.erosion_risk_index.toFixed(3) : (language === 'ta' ? 'தகவல் இல்லை' : 'N/A')}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Salinity Index (SI1):</Text>
          <Text style={[styles.infoValue, { color: '#f59e42' }]}>
            {indices && typeof indices.salinity_index_si1 === 'number' ? indices.salinity_index_si1.toFixed(3) : (language === 'ta' ? 'தகவல் இல்லை' : 'N/A')}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Slope:</Text>
          <Text style={[styles.infoValue, { color: '#f59e42' }]}>
            {indices && typeof indices.slope === 'number' ? indices.slope.toFixed(3) : (language === 'ta' ? 'தகவல் இல்லை' : 'N/A')}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>
            {language === 'ta' ? 'கடைசி புதுப்பித்தல்:' : 'Last Updated:'}
          </Text>
          <Text style={styles.infoValue}>
            {lastUpdated ? dayjs(lastUpdated).fromNow() : (language === 'ta' ? 'தகவல் இல்லை' : 'N/A')}
          </Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.actionButton}>
          <Download size={16} color="#ffffff" />
          <Text style={styles.actionButtonText}>
            {language === 'ta' ? 'பதிவிறக்கம்' : 'Download'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionButton, styles.secondaryButton]} onPress={async () => {
          if (!userId || !boundaries[0]) return;
          try {
            const res = await apiService.getNDVIhotspot(userId, boundaries[0]);
            Alert.alert('NDVI Hotspot', JSON.stringify(res));
          } catch (e) {
            const errMsg = e instanceof Error ? e.message : 'Failed to fetch NDVI hotspot';
            Alert.alert('Error', errMsg);
          }
        }}>
          <Layers size={16} color="#374151" />
          <Text style={[styles.actionButtonText, { color: '#374151' }]}>
            {language === 'ta' ? 'அடுக்குகள்' : 'Layers'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// Helper to get centroid of polygon
function getCentroid(coords: Array<{ latitude: number; longitude: number }>) {
  let lat = 0, lng = 0;
  coords.forEach(c => {
    lat += c.latitude;
    lng += c.longitude;
  });
  return {
    latitude: lat / coords.length,
    longitude: lng / coords.length,
  };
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  mapTypeButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 8,
    borderRadius: 20,
  },
  map: {
    flex: 1,
  },
  layerControls: {
    position: 'absolute',
    top: 100,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
  },
  layerButton: {
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    gap: 6,
  },
  layerButtonActive: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#22c55e',
  },
  layerIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  layerText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#374151',
  },
  infoPanel: {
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
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    color: '#1f2937',
    fontWeight: 'bold',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#22c55e',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  secondaryButton: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  actionButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  ndviOverlay: {
    position: 'absolute',
    top: 60, // Move higher so it's above layer controls
    left: 20,
    backgroundColor: '#ffffffee',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2, // Stronger shadow
    shadowRadius: 6,
    elevation: 6, // Higher elevation
    zIndex: 100,
    borderWidth: 1,
    borderColor: '#22c55e', // Green border for contrast
    gap: 8,
  },
  ndviOverlayLabel: {
    fontSize: 14,
    color: '#22c55e',
    fontWeight: 'bold',
    marginRight: 8,
  },
  ndviOverlayValue: {
    fontSize: 16,
    color: '#22c55e',
    fontWeight: 'bold',
  },
  ndviMarker: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#22c55e',
    alignItems: 'center',
    justifyContent: 'center',
    width:120,
    minHeight: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 4,
    flexDirection: 'column',
  },
  
  ndviMarkerLabel: {
    fontSize: 8,
    color: '#22c55e',
    fontWeight: '600',
    lineHeight: 12,
    marginBottom: 2,
  },
  
  ndviMarkerValue: {
    fontSize: 14,
    color: '#22c55e',
    fontWeight: '700',
    lineHeight: 18,
  },
  
  
});