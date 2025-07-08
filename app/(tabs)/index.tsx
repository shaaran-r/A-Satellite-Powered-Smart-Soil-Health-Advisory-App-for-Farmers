import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Image, KeyboardAvoidingView, Platform, ScrollView, Keyboard, TouchableWithoutFeedback } from 'react-native';
import { apiService } from '@/services/api';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import Checkbox from 'expo-checkbox';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';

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
          // If user exists, check if name and password match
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
      {/* Background image and decorations OUTSIDE KeyboardAvoidingView */}
      <Image
        source={require('@/assets/images/bg3.jpeg')}
        style={styles.backgroundImage}
        resizeMode="cover"
      />
      <View style={styles.leafTopLeft} />
      <View style={styles.leafTopRight} />
      <View style={styles.leafBottomLeft} />
      <View style={styles.leafBottomRight} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'position'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={{ flex: 1 }}>
              {/* Your inner content here (logo, inputs, buttons, etc.) */}
              <View style={styles.container}>
                {/* Logo */}
                <Image source={require('@/assets/images/logo.png')} style={styles.logo} />
                <Text style={styles.welcome}>Welcome Back</Text>
                <Text style={styles.subtitle}>Login to your Account.</Text>
                {/* Username/Mail input */}
                <View style={styles.inputWrapper}>
                  <MaterialIcons name="person" size={22} color="#166534" style={{ marginRight: 8 }} />
                  <TextInput
                    style={styles.input}
                    placeholder="User Name / Mail"
                    placeholderTextColor="#16653499"
                    value={username}
                    onChangeText={setUsername}
                    autoCapitalize="none"
                  />
                </View>
                {/* Phone input */}
                <View style={styles.inputWrapper}>
                  <MaterialIcons name="phone" size={22} color="#166534" style={{ marginRight: 8 }} />
                  <TextInput
                    style={styles.input}
                    placeholder="Phone Number"
                    placeholderTextColor="#16653499"
                    value={phone}
                    onChangeText={setPhone}
                    keyboardType="phone-pad"
                    autoCapitalize="none"
                  />
                </View>
                {/* Password input */}
                <View style={styles.inputWrapper}>
                  <MaterialIcons name="lock" size={22} color="#166534" style={{ marginRight: 8 }} />
                  <TextInput
                    style={styles.input}
                    placeholder="Password"
                    placeholderTextColor="#16653499"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                  />
                  <Ionicons name="eye-outline" size={22} color="#166534" style={{ marginLeft: 8 }} />
                </View>
                {/* Remember me and Forgot password */}
                <View style={styles.rowBetween}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Checkbox value={rememberMe} onValueChange={setRememberMe} color={rememberMe ? '#166534' : undefined} />
                    <Text style={styles.rememberMe}> Remember me</Text>
                  </View>
                  <TouchableOpacity>
                    <Text style={styles.forgot}>Forgot password?</Text>
                  </TouchableOpacity>
                </View>
                {/* Login button */}
                <TouchableOpacity style={styles.button} onPress={handleSignup} disabled={loading}>
                  <Text style={styles.buttonText}>{loading ? 'Signing In...' : 'Login'}</Text>
                </TouchableOpacity>
                {/* Sign up link */}
                <View style={styles.signupRow}>
                  <Text style={styles.signupText}>Don't have account? </Text>
                  <TouchableOpacity onPress={() => router.push('/Register')}>
                    <Text style={styles.signupLink}>Sign up</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  bgDecor: { flex: 1, backgroundColor: '#f6fef9' },
  backgroundImage: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%', opacity: 0.5, zIndex: 0 },
  leafTopLeft: { position: 'absolute', top: -40, left: -40, width: 120, height: 80, backgroundColor: '#22c55e', borderTopLeftRadius: 100, borderBottomRightRadius: 80, opacity: 0.4 },
  leafTopRight: { position: 'absolute', top: -30, right: -50, width: 140, height: 90, backgroundColor: '#166534', borderTopRightRadius: 120, borderBottomLeftRadius: 90, opacity: 0.3 },
  leafBottomLeft: { position: 'absolute', bottom: -30, left: -30, width: 80, height: 60, backgroundColor: '#166534', borderTopLeftRadius: 60, borderBottomRightRadius: 60, opacity: 0.2 },
  leafBottomRight: { position: 'absolute', bottom: -20, right: -20, width: 60, height: 40, backgroundColor: '#22c55e', borderTopRightRadius: 40, borderBottomLeftRadius: 40, opacity: 0.2 },
  container: { flex: 1, justifyContent: 'center', padding: 24 },
  logo: { width: 60, height: 60, alignSelf: 'center', marginBottom: 16, resizeMode: 'contain' },
  welcome: { fontSize: 28, fontWeight: 'bold', color: '#166534', textAlign: 'center', marginBottom: 4 },
  subtitle: { fontSize: 15, color: '#166534bb', textAlign: 'center', marginBottom: 24 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#e6f9ed', borderRadius: 12, paddingHorizontal: 12, marginBottom: 16, borderWidth: 1, borderColor: '#b6e4c7' },
  input: { flex: 1, height: 48, color: '#166534', fontSize: 16 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  rememberMe: { color: '#166534', fontSize: 14 },
  forgot: { color: '#166534', fontWeight: 'bold', fontSize: 14 },
  button: { backgroundColor: '#166534', padding: 16, borderRadius: 24, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
  signupRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 24 },
  signupText: { color: '#166534', fontSize: 15 },
  signupLink: { color: '#166534', fontWeight: 'bold', fontSize: 15, textDecorationLine: 'underline' },
});
