import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import {
  Camera,
  MapPin,
  TrendingUp,
  DollarSign,
  CloudRain,
  Thermometer,
  Languages,
  Bell,
} from 'lucide-react-native';
import { router } from 'expo-router';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useWeather } from '@/contexts/weatherContext';

export default function HomePage() {
  const { language, toggleLanguage, t } = useLanguage();
  const { user } = useAuth();
  const { detailedForecast, insight, loading, error } = useWeather();
  const [cropData, setCropData] = useState({
    ndvi: 0.42,
    soilType: 'Red Loamy',
    cropType: 'Rice',
    creditScore: 78,
    rainfall: '12mm expected',
  });

  const handleGetAdvisory = () => {
    router.push('/recommendations'); // Updated to route to /recommendations.tsx
  };

  const handleCheckCreditScore = () => {
    router.push('./credit-score');
  };

  const handleAddFarm = () => {
    router.push('/location-input');
  };

  const handleUploadPhoto = () => {
    router.push('./disease-detection');
  };

  const getHealthColor = (ndvi: number) => {
    if (ndvi >= 0.4) return '#22c55e';
    if (ndvi >= 0.3) return '#f59e0b';
    return '#ef4444';
  };

  const getHealthStatus = (ndvi: number) => {
    if (ndvi >= 0.4) return language === 'ta' ? 'நல்ல' : 'Good';
    if (ndvi >= 0.3) return language === 'ta' ? 'சராசரி' : 'Average';
    return language === 'ta' ? 'மோசம்' : 'Poor';
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>
              {language === 'ta' ? 'வணக்கம்' : 'Welcome'}
            </Text>
            <Text style={styles.farmerName}>
              {user?.name || (language === 'ta' ? 'விவசாயி' : 'Farmer')}
            </Text>
            <Text style={styles.location}>
              <MapPin size={12} color="#64748b" />
              {' ' + (
                language === 'ta'
                  ? (user?.taluk_tamil_name || 'திருவள்ளூர், தமிழ்நாடு')
                  : (user?.taluk_name || 'Tiruvallur, Tamil Nadu')
              )}
            </Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity onPress={toggleLanguage} style={styles.langButton}>
              <Languages size={20} color="#ffffff" />
              <Text style={styles.langText}>{language === 'ta' ? 'EN' : 'TA'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.notificationButton}>
              <Bell size={20} color="#ffffff" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Smart Advisory Banner */}
      <View style={styles.advisoryBanner}>
        <CloudRain size={20} color="#3b82f6" />
        <Text style={styles.advisoryText}>
          {insight}
        </Text>
      </View>

      {/* Current Farm Status */}
      <View style={styles.farmStatus}>
        <Text style={styles.sectionTitle}>
          {language === 'ta' ? 'தற்போதைய பண்ணை நிலை' : 'Current Farm Status'}
        </Text>
        <View style={styles.statusGrid}>
          <View style={styles.statusCard}>
            <View style={styles.statusHeader}>
              <TrendingUp size={16} color={getHealthColor(user?.ndvi ?? cropData.ndvi)} />
              <Text style={styles.statusLabel}>NDVI</Text>
            </View>
            <Text style={[styles.statusValue, { color: getHealthColor(user?.ndvi ?? cropData.ndvi) }]}>
              {user?.ndvi?.toFixed(2)}
            </Text>
            <Text style={styles.statusSubtext}>
              {getHealthStatus(user?.ndvi || cropData.ndvi)}
            </Text>
          </View>

          <View style={styles.statusCard}>
            <View style={styles.statusHeader}>
              <Thermometer size={16} color="#8b5cf6" />
              <Text style={styles.statusLabel}>
                {language === 'ta' ? 'மண் வகை' : 'Soil Type'}
              </Text>
            </View>
            <Text style={styles.statusValue}>{cropData.soilType}</Text>
            <Text style={styles.statusSubtext}>pH 6.5</Text>
          </View>

          <View style={styles.statusCard}>
            <View style={styles.statusHeader}>
              <Text style={styles.cropIcon}>🌾</Text>
              <Text style={styles.statusLabel}>
                {language === 'ta' ? 'பயிர்' : 'Crop'}
              </Text>
            </View>
            <Text style={styles.statusValue}>{cropData.cropType}</Text>
            <Text style={styles.statusSubtext}>
              {language === 'ta' ? '45 நாட்கள்' : '45 days'}
            </Text>
          </View>

          <View style={styles.statusCard}>
            <View style={styles.statusHeader}>
              <DollarSign size={16} color="#f59e0b" />
              <Text style={styles.statusLabel}>
                {language === 'ta' ? 'கடன் மதிப்பெண்' : 'Credit Score'}
              </Text>
            </View>
            <Text style={[styles.statusValue, { color: '#f59e0b' }]}>
              {cropData.creditScore}
            </Text>
            <Text style={styles.statusSubtext}>
              {language === 'ta' ? 'நல்ல' : 'Good'}
            </Text>
          </View>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionsSection}>
        <Text style={styles.sectionTitle}>
          {language === 'ta' ? 'விரைவு செயல்கள்' : 'Quick Actions'}
        </Text>
        <View style={styles.actionGrid}>
          <TouchableOpacity style={styles.actionButton} onPress={handleGetAdvisory}>
            <TrendingUp size={24} color="#22c55e" />
            <Text style={styles.actionText}>
              {language === 'ta' ? 'ஆலோசனை பெறுங்கள்' : 'Get Advisory'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={handleCheckCreditScore}>
            <DollarSign size={24} color="#f59e0b" />
            <Text style={styles.actionText}>
              {language === 'ta' ? 'கடன் மதிப்பெண்' : 'Credit Score'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={handleAddFarm}>
            <MapPin size={24} color="#3b82f6" />
            <Text style={styles.actionText}>
              {language === 'ta' ? 'பண்ணை சேர்க்க' : 'Add Farm'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={handleUploadPhoto}>
            <Camera size={24} color="#8b5cf6" />
            <Text style={styles.actionText}>
              {language === 'ta' ? 'நோய் புகைப்படம்' : 'Disease Photo'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Weather Card */}
      <View style={styles.weatherCard}>
        <Text style={styles.weatherTitle}>
          {language === 'ta' ? 'வானிலை முன்னறிவிப்பு' : 'Weather Forecast'}
        </Text>
        <View style={styles.weatherInfo}>
          <CloudRain size={20} color="#3b82f6" style={{ marginRight: 8 }} />
          <View style={{ flex: 1 }}>
            <Text style={styles.weatherText}>
              {detailedForecast}
            </Text>
          </View>
        </View>
        <Text style={styles.weatherAdvice}>
          {language === 'ta' 
            ? 'உங்கள் பயிர்களை மூடி வைக்கவும்'
            : 'Cover your crops for protection'
          }
        </Text>
      </View>
    </ScrollView>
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
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  greeting: {
    color: '#ffffff',
    fontSize: 16,
    opacity: 0.9,
  },
  farmerName: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: 'bold',
    marginVertical: 4,
  },
  location: {
    color: '#ffffff',
    fontSize: 14,
    opacity: 0.8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  langButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  langText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  notificationButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 8,
    borderRadius: 20,
  },
  advisoryBanner: {
    backgroundColor: '#dbeafe',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  advisoryText: {
    color: '#1e40af',
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  farmStatus: {
    margin: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statusCard: {
    backgroundColor: '#ffffff',
    flex: 1,
    minWidth: '45%',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  statusLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
  },
  statusValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  statusSubtext: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 4,
  },
  cropIcon: {
    fontSize: 16,
  },
  actionsSection: {
    margin: 16,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionButton: {
    backgroundColor: '#ffffff',
    flex: 1,
    minWidth: '45%',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionText: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    textAlign: 'center',
  },
  weatherCard: {
    backgroundColor: '#ffffff',
    margin: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  weatherTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 12,
    textAlign: 'left',
  },
  weatherInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 8,
  },
  weatherText: {
    fontSize: 15,
    color: '#374151',
    fontWeight: '500',
    textAlign: 'left',
    lineHeight: 22,
  },
  weatherAdvice: {
    fontSize: 13,
    color: '#64748b',
    fontStyle: 'italic',
    marginTop: 8,
    textAlign: 'left',
  },
});