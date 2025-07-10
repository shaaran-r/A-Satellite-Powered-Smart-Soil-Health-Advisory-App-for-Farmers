import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Image, KeyboardAvoidingView,
  Platform, ScrollView, Keyboard, TouchableWithoutFeedback, ActivityIndicator
} from 'react-native';
import { apiService } from '@/services/api';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import Checkbox from 'expo-checkbox';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';

export default function SignupPage() {
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const { login } = useAuth();

  const handleSignup = async () => {
    if (!username || !phone || !password) {
      Alert.alert('Error', 'All fields are required');
      return;
    }
    setLoading(true);
    try {
      const res = await apiService.signup(username, phone, password);
      if (res.success) {
        if (res.alreadyExists) {
          await login(res.userId);
          Alert.alert('Success', 'Logged IN!', [
            { text: 'OK', onPress: () => router.push('./home') }
          ]);
        } else {
          Alert.alert('Error', 'Invalid details. Please check your username and password.');
        }
      } else {
        Alert.alert('Error', res.error || 'SignIn failed');
      }
    } catch (e: any) {
      Alert.alert('Error', e.message || 'SignIn failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.bgDecor}>
      <Image
        source={require('@/assets/images/bg3.jpeg')}
        style={styles.backgroundImage}
        resizeMode="cover"
      />
      {/* Gradient Overlay */}
      <View style={styles.overlay} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={styles.centered}>
              <BlurView intensity={100} tint="light" style={styles.loginCard}>
                <Image source={require('@/assets/images/logo.png')} style={styles.logo} />
                <Text style={styles.welcome}>Hello Gen-Z 🌿</Text>
                <Text style={styles.subtitle}>Sign in to explore your smart farm!</Text>

                <View style={styles.inputWrapper}>
                  <MaterialIcons name="person" size={22} color="#16a34a" style={styles.icon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Username or Email"
                    placeholderTextColor="#16653488"
                    value={username}
                    onChangeText={setUsername}
                  />
                </View>

                <View style={styles.inputWrapper}>
                  <MaterialIcons name="phone" size={22} color="#16a34a" style={styles.icon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Phone Number"
                    placeholderTextColor="#16653488"
                    keyboardType="phone-pad"
                    value={phone}
                    onChangeText={setPhone}
                  />
                </View>

                <View style={styles.inputWrapper}>
                  <MaterialIcons name="lock" size={22} color="#16a34a" style={styles.icon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Password"
                    placeholderTextColor="#16653488"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                  />
                  <Ionicons name="eye-outline" size={22} color="#16653488" />
                </View>

                <View style={styles.rowBetween}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Checkbox value={rememberMe} onValueChange={setRememberMe} color="#22c55e" />
                    <Text style={styles.rememberMe}> Remember me</Text>
                  </View>
                  <TouchableOpacity>
                    <Text style={styles.forgot}>Forgot password?</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={[styles.button, loading && { backgroundColor: '#14532d' }]}
                  onPress={handleSignup}
                  disabled={loading}
                >
                  {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Login</Text>}
                </TouchableOpacity>

                <View style={styles.signupRow}>
                  <Text style={styles.signupText}>Don't have an account?</Text>
                  <TouchableOpacity onPress={() => router.push('/Register')}>
                    <Text style={styles.signupLink}> Sign up</Text>
                  </TouchableOpacity>
                </View>
              </BlurView>
            </View>
          </TouchableWithoutFeedback>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  bgDecor: { flex: 1, backgroundColor: '#f0fdf4' },
  backgroundImage: { position: 'absolute', width: '100%', height: '100%' },
  overlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(22, 101, 52, 0.25)',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 700,
    padding: 20,
  },
  logo: { width: 80, height: 80, resizeMode: 'contain', marginBottom: 20 },
  welcome: { fontSize: 28, fontWeight: '800', color: '#14532d', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#166534cc', marginBottom: 20, textAlign: 'center' },
  loginCard: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 24,
    padding: 26,
    backgroundColor: 'rgba(255,255,255,0.7)',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e0fce5',
    borderRadius: 14,
    paddingHorizontal: 14,
    marginBottom: 16,
    height: 54,
    borderWidth: 1,
    borderColor: '#bef264',
  },
  icon: { marginRight: 8 },
  input: { flex: 1, fontSize: 16, color: '#166534' },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  rememberMe: { fontSize: 15, color: '#14532d' },
  forgot: { fontWeight: 'bold', color: '#166534' },
  button: {
    backgroundColor: '#16a34a',
    padding: 16,
    borderRadius: 26,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  signupRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  signupText: { fontSize: 15, color: '#166534' },
  signupLink: { fontWeight: 'bold', fontSize: 15, color: '#166534', textDecorationLine: 'underline' },
});

// Hide bottom tab bar
export const options = {
  tabBarStyle: { display: 'none' },
  tabBarButton: () => null,
};