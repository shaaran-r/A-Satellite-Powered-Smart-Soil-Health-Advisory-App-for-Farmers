import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { User, MapPin, Phone, CreditCard, Droplets, Calendar, FileText, CreditCard as Edit3, Save } from 'lucide-react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';

export default function ProfilePage() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    name: 'Raman Kumar',
    phone: '+91 9876543210',
    village: 'Tiruvallur',
    district: 'Tiruvallur',
    state: 'Tamil Nadu',
    farmSize: '2.3',
    cropHistory: ['Rice', 'Sugarcane', 'Cotton'],
    irrigationMethod: 'Drip Irrigation',
    kccNumber: 'KCC123456789',
    aadhaar: '1234-5678-9012',
  });

  const handleSave = () => {
    setIsEditing(false);
    Alert.alert(
      language === 'ta' ? 'வெற்றி' : 'Success',
      language === 'ta' ? 'சுயவிவர வெற்றிகரமாக புதுப்பித்தல்' : 'Profile updated successfully'
    );
  };

  const farms = [
    {
      id: 1,
      name: language === 'ta' ? 'முதல் பண்ணை' : 'Farm 1',
      size: '1.5 acres',
      crop: 'Rice',
      ndvi: 0.45,
      location: 'North Field',
    },
    {
      id: 2,
      name: language === 'ta' ? 'இரண்டாவது பண்ணை' : 'Farm 2',
      size: '0.8 acres',
      crop: 'Sugarcane',
      ndvi: 0.38,
      location: 'South Field',
    },
  ];

  const getHealthColor = (ndvi: number) => {
    if (ndvi >= 0.4) return '#22c55e';
    if (ndvi >= 0.3) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {language === 'ta' ? 'சுயவிவரம்' : 'Profile'}
        </Text>
        <TouchableOpacity
          style={styles.editButton}
          onPress={isEditing ? handleSave : () => setIsEditing(true)}
        >
          {isEditing ? (
            <Save size={16} color="#ffffff" />
          ) : (
            <Edit3 size={16} color="#ffffff" />
          )}
          <Text style={styles.editButtonText}>
            {isEditing 
              ? (language === 'ta' ? 'சேமி' : 'Save')
              : (language === 'ta' ? 'திருத்து' : 'Edit')
            }
          </Text>
        </TouchableOpacity>
      </View>

      {/* Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatarContainer}>
          <User size={40} color="#22c55e" />
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>{profileData.name}</Text>
          <Text style={styles.profileSubtext}>
            {language === 'ta' ? 'விவசாயி' : 'Farmer'} • {profileData.village}
          </Text>
        </View>
      </View>

      {/* Personal Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {language === 'ta' ? 'தனிப்பட்ட தகவல்' : 'Personal Information'}
        </Text>
        
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.infoHeader}>
              <User size={16} color="#64748b" />
              <Text style={styles.infoLabel}>
                {language === 'ta' ? 'பெயர்' : 'Name'}
              </Text>
            </View>
            {isEditing ? (
              <TextInput
                style={styles.textInput}
                value={profileData.name}
                onChangeText={(text) => setProfileData({...profileData, name: text})}
              />
            ) : (
              <Text style={styles.infoValue}>{profileData.name}</Text>
            )}
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoHeader}>
              <Phone size={16} color="#64748b" />
              <Text style={styles.infoLabel}>
                {language === 'ta' ? 'தொலைபேசி' : 'Phone'}
              </Text>
            </View>
            {isEditing ? (
              <TextInput
                style={styles.textInput}
                value={profileData.phone}
                onChangeText={(text) => setProfileData({...profileData, phone: text})}
              />
            ) : (
              <Text style={styles.infoValue}>{profileData.phone}</Text>
            )}
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoHeader}>
              <MapPin size={16} color="#64748b" />
              <Text style={styles.infoLabel}>
                {language === 'ta' ? 'இடம்' : 'Location'}
              </Text>
            </View>
            <Text style={styles.infoValue}>
              {profileData.village}, {profileData.district}, {profileData.state}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoHeader}>
              <CreditCard size={16} color="#64748b" />
              <Text style={styles.infoLabel}>
                {language === 'ta' ? 'ஆதார்' : 'Aadhaar'}
              </Text>
            </View>
            <Text style={styles.infoValue}>{profileData.aadhaar}</Text>
          </View>
        </View>
      </View>

      {/* Farm Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {language === 'ta' ? 'பண்ணை தகவல்' : 'Farm Information'}
        </Text>
        
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.infoHeader}>
              <Text style={styles.farmIcon}>🌾</Text>
              <Text style={styles.infoLabel}>
                {language === 'ta' ? 'மொத்த பரப்பளவு' : 'Total Farm Size'}
              </Text>
            </View>
            <Text style={styles.infoValue}>{profileData.farmSize} acres</Text>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoHeader}>
              <Droplets size={16} color="#64748b" />
              <Text style={styles.infoLabel}>
                {language === 'ta' ? 'நீர்ப்பாசன முறை' : 'Irrigation Method'}
              </Text>
            </View>
            <Text style={styles.infoValue}>{profileData.irrigationMethod}</Text>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoHeader}>
              <Calendar size={16} color="#64748b" />
              <Text style={styles.infoLabel}>
                {language === 'ta' ? 'பயிர் வரலாறு' : 'Crop History'}
              </Text>
            </View>
            <Text style={styles.infoValue}>
              {profileData.cropHistory.join(', ')}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoHeader}>
              <FileText size={16} color="#64748b" />
              <Text style={styles.infoLabel}>
                {language === 'ta' ? 'KCC எண்' : 'KCC Number'}
              </Text>
            </View>
            <Text style={styles.infoValue}>{profileData.kccNumber}</Text>
          </View>
        </View>
      </View>

      {/* My Farms */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {language === 'ta' ? 'எனது பண்ணைகள்' : 'My Farms'}
        </Text>
        
        {farms.map((farm) => (
          <View key={farm.id} style={styles.farmCard}>
            <View style={styles.farmHeader}>
              <Text style={styles.farmName}>{farm.name}</Text>
              <View style={[styles.healthBadge, { backgroundColor: getHealthColor(farm.ndvi) }]}>
                <Text style={styles.healthBadgeText}>NDVI {farm.ndvi}</Text>
              </View>
            </View>
            <View style={styles.farmDetails}>
              <Text style={styles.farmDetail}>
                <Text style={styles.farmDetailLabel}>
                  {language === 'ta' ? 'பரப்பளவு: ' : 'Size: '}
                </Text>
                {farm.size}
              </Text>
              <Text style={styles.farmDetail}>
                <Text style={styles.farmDetailLabel}>
                  {language === 'ta' ? 'பயிர்: ' : 'Crop: '}
                </Text>
                {farm.crop}
              </Text>
              <Text style={styles.farmDetail}>
                <Text style={styles.farmDetailLabel}>
                  {language === 'ta' ? 'இடம்: ' : 'Location: '}
                </Text>
                {farm.location}
              </Text>
            </View>
          </View>
        ))}
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {language === 'ta' ? 'விரைவு செயல்கள்' : 'Quick Actions'}
        </Text>
        
        <TouchableOpacity style={styles.actionItem}>
          <CreditCard size={20} color="#22c55e" />
          <Text style={styles.actionText}>
            {language === 'ta' ? 'கடன் அறிக்கை பதிவிறக்கம்' : 'Download Credit Report'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionItem}>
          <FileText size={20} color="#3b82f6" />
          <Text style={styles.actionText}>
            {language === 'ta' ? 'பண்ணை ஆரோக்கிய சுருக்கம்' : 'Farm Health Summary'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionItem}>
          <Calendar size={20} color="#8b5cf6" />
          <Text style={styles.actionText}>
            {language === 'ta' ? 'கடந்த ஆலோசனை வரலாறு' : 'Past Advisory History'}
          </Text>
        </TouchableOpacity>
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
  editButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  editButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  profileCard: {
    backgroundColor: '#ffffff',
    margin: 16,
    padding: 20,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f0fdf4',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  profileSubtext: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  infoCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoRow: {
    marginBottom: 16,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  infoLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
    textTransform: 'uppercase',
  },
  infoValue: {
    fontSize: 16,
    color: '#1f2937',
    fontWeight: '500',
  },
  textInput: {
    fontSize: 16,
    color: '#1f2937',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    paddingVertical: 4,
  },
  farmIcon: {
    fontSize: 16,
  },
  farmCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  farmHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  farmName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  healthBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  healthBadgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  farmDetails: {
    gap: 4,
  },
  farmDetail: {
    fontSize: 14,
    color: '#64748b',
  },
  farmDetailLabel: {
    fontWeight: '600',
    color: '#374151',
  },
  actionItem: {
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    gap: 12,
  },
  actionText: {
    fontSize: 16,
    color: '#374151',
    fontWeight: '500',
  },
});