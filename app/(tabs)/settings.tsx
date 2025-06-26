import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { Languages, Bell, CircleHelp as HelpCircle, Shield, LogOut, Download, Info, ChevronRight } from 'lucide-react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { router } from 'expo-router';

export default function SettingsPage() {
  const { language, toggleLanguage } = useLanguage();
  const { logout } = useAuth();
  const [notifications, setNotifications] = useState({
    cropAlerts: true,
    weatherUpdates: true,
    creditUpdates: false,
    marketPrices: true,
  });

  const handleLogout = () => {
    Alert.alert(
      language === 'ta' ? 'வெளியேறு' : 'Logout',
      language === 'ta' ? 'நீங்கள் நிச்சயமாக வெளியேற விரும்புகிறீர்களா?' : 'Are you sure you want to logout?',
      [
        {
          text: language === 'ta' ? 'ரத்து' : 'Cancel',
          style: 'cancel',
        },
        {
          text: language === 'ta' ? 'வெளியேறு' : 'Logout',
          style: 'destructive',
          onPress: () => {
            logout();
            setTimeout(() => {
              router.replace('/');
            }, 100);
          },
        },
      ]
    );
  };

  const handleNotificationToggle = (key: string, value: boolean) => {
    setNotifications(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {language === 'ta' ? 'அமைப்புகள்' : 'Settings'}
        </Text>
      </View>

      {/* Language Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {language === 'ta' ? 'மொழி' : 'Language'}
        </Text>
        <TouchableOpacity style={styles.settingsItem} onPress={toggleLanguage}>
          <View style={styles.settingsItemLeft}>
            <Languages size={20} color="#22c55e" />
            <Text style={styles.settingsItemText}>
              {language === 'ta' ? 'மொழி மாற்று' : 'Change Language'}
            </Text>
          </View>
          <View style={styles.settingsItemRight}>
            <Text style={styles.settingsItemValue}>
              {language === 'ta' ? 'தமிழ்' : 'English'}
            </Text>
            <ChevronRight size={16} color="#64748b" />
          </View>
        </TouchableOpacity>
      </View>

      {/* Notifications Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {language === 'ta' ? 'அறிவிப்புகள்' : 'Notifications'}
        </Text>
        
        <View style={styles.settingsCard}>
          <View style={styles.settingsItem}>
            <View style={styles.settingsItemLeft}>
              <Bell size={20} color="#22c55e" />
              <Text style={styles.settingsItemText}>
                {language === 'ta' ? 'பயிர் எச்சரிக்கைகள்' : 'Crop Alerts'}
              </Text>
            </View>
            <Switch
              value={notifications.cropAlerts}
              onValueChange={(value) => handleNotificationToggle('cropAlerts', value)}
              trackColor={{ false: '#e5e7eb', true: '#22c55e' }}
              thumbColor={notifications.cropAlerts ? '#ffffff' : '#f4f3f4'}
            />
          </View>

          <View style={styles.settingsItem}>
            <View style={styles.settingsItemLeft}>
              <Text style={styles.weatherIcon}>🌤️</Text>
              <Text style={styles.settingsItemText}>
                {language === 'ta' ? 'வானிலை புதுப்பிப்புகள்' : 'Weather Updates'}
              </Text>
            </View>
            <Switch
              value={notifications.weatherUpdates}
              onValueChange={(value) => handleNotificationToggle('weatherUpdates', value)}
              trackColor={{ false: '#e5e7eb', true: '#22c55e' }}
              thumbColor={notifications.weatherUpdates ? '#ffffff' : '#f4f3f4'}
            />
          </View>

          <View style={styles.settingsItem}>
            <View style={styles.settingsItemLeft}>
              <Text style={styles.creditIcon}>💳</Text>
              <Text style={styles.settingsItemText}>
                {language === 'ta' ? 'கடன் புதுப்பிப்புகள்' : 'Credit Updates'}
              </Text>
            </View>
            <Switch
              value={notifications.creditUpdates}
              onValueChange={(value) => handleNotificationToggle('creditUpdates', value)}
              trackColor={{ false: '#e5e7eb', true: '#22c55e' }}
              thumbColor={notifications.creditUpdates ? '#ffffff' : '#f4f3f4'}
            />
          </View>

          <View style={styles.settingsItem}>
            <View style={styles.settingsItemLeft}>
              <Text style={styles.marketIcon}>📈</Text>
              <Text style={styles.settingsItemText}>
                {language === 'ta' ? 'சந்தை விலைகள்' : 'Market Prices'}
              </Text>
            </View>
            <Switch
              value={notifications.marketPrices}
              onValueChange={(value) => handleNotificationToggle('marketPrices', value)}
              trackColor={{ false: '#e5e7eb', true: '#22c55e' }}
              thumbColor={notifications.marketPrices ? '#ffffff' : '#f4f3f4'}
            />
          </View>
        </View>
      </View>

      {/* Help & Support Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {language === 'ta' ? 'உதவி மற்றும் ஆதரவு' : 'Help & Support'}
        </Text>
        
        <View style={styles.settingsCard}>
          <TouchableOpacity 
            style={styles.settingsItem}
            onPress={() => router.push('/help')}
          >
            <View style={styles.settingsItemLeft}>
              <HelpCircle size={20} color="#3b82f6" />
              <Text style={styles.settingsItemText}>
                {language === 'ta' ? 'உதவி மற்றும் FAQ' : 'Help & FAQ'}
              </Text>
            </View>
            <ChevronRight size={16} color="#64748b" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingsItem}>
            <View style={styles.settingsItemLeft}>
              <Download size={20} color="#8b5cf6" />
              <Text style={styles.settingsItemText}>
                {language === 'ta' ? 'பயன்பாட்டு வழிகாட்டி' : 'App Tutorial'}
              </Text>
            </View>
            <ChevronRight size={16} color="#64748b" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingsItem}>
            <View style={styles.settingsItemLeft}>
              <Info size={20} color="#f59e0b" />
              <Text style={styles.settingsItemText}>
                {language === 'ta' ? 'பயன்பாட்டு தகவல்' : 'About App'}
              </Text>
            </View>
            <View style={styles.settingsItemRight}>
              <Text style={styles.settingsItemValue}>v1.0.0</Text>
              <ChevronRight size={16} color="#64748b" />
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Privacy & Security Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          {language === 'ta' ? 'தனியுரிமை மற்றும் பாதுகாப்பு' : 'Privacy & Security'}
        </Text>
        
        <View style={styles.settingsCard}>
          <TouchableOpacity style={styles.settingsItem}>
            <View style={styles.settingsItemLeft}>
              <Shield size={20} color="#ef4444" />
              <Text style={styles.settingsItemText}>
                {language === 'ta' ? 'தனியுரிமை கொள்கை' : 'Privacy Policy'}
              </Text>
            </View>
            <ChevronRight size={16} color="#64748b" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingsItem}>
            <View style={styles.settingsItemLeft}>
              <Text style={styles.termsIcon}>📄</Text>
              <Text style={styles.settingsItemText}>
                {language === 'ta' ? 'பயன்பாட்டு நிபந்தனைகள்' : 'Terms of Service'}
              </Text>
            </View>
            <ChevronRight size={16} color="#64748b" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Account Section */}
      <View style={styles.section}>
        <View style={styles.settingsCard}>
          <TouchableOpacity style={styles.settingsItem} onPress={handleLogout}>
            <View style={styles.settingsItemLeft}>
              <LogOut size={20} color="#ef4444" />
              <Text style={[styles.settingsItemText, { color: '#ef4444' }]}>
                {language === 'ta' ? 'வெளியேறு' : 'Logout'}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          {language === 'ta' 
            ? 'விவசாயிகளுக்காக ❤️ உடன் உருவாக்கப்பட்டது'
            : 'Made with ❤️ for Farmers'
          }
        </Text>
        <Text style={styles.footerVersion}>
          {language === 'ta' ? 'பதிப்பு 1.0.0' : 'Version 1.0.0'}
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
    paddingBottom: 16,
    paddingHorizontal: 20,
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  settingsCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  settingsItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  settingsItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  settingsItemText: {
    fontSize: 16,
    color: '#374151',
    fontWeight: '500',
  },
  settingsItemValue: {
    fontSize: 14,
    color: '#64748b',
  },
  weatherIcon: {
    fontSize: 20,
  },
  creditIcon: {
    fontSize: 20,
  },
  marketIcon: {
    fontSize: 20,
  },
  termsIcon: {
    fontSize: 20,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 16,
  },
  footerText: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 4,
  },
  footerVersion: {
    fontSize: 12,
    color: '#9ca3af',
  },
});