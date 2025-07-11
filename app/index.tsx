import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Keyboard,
  TouchableWithoutFeedback,
  ActivityIndicator,
  ImageBackground,
} from 'react-native';
import { apiService } from '@/services/api';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import Checkbox from 'expo-checkbox';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function SignupPage() {
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const { login } = useAuth();

  const handleSignup = async () => {
    if (!username || !phone || !password) {
      Alert.alert('Missing Fields', 'Please fill out all the information.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiService.signup(username, phone, password);
      if (res.success) {
        if (res.alreadyExists) {
          await login(res.userId);
          Alert.alert('Welcome Back!', 'You are successfully logged in!', [
            { text: 'OK', onPress: () => router.push('./home') },
          ]);
        } else {
          Alert.alert('Invalid Credentials', 'Please check your details again.');
        }
      } else {
        Alert.alert('Signup Failed', res.error || 'Something went wrong.');
      }
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground source={require('@/assets/images/bg3.jpeg')} style={{ flex: 1 }} resizeMode="cover">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={styles.card}>
              <Image source={require('@/assets/images/logo.png')} style={styles.logo} />
              <Text style={styles.title}>Grow with Tech 🌱</Text>
              <Text style={styles.subtitle}>Smart Agriculture Login</Text>

              <View style={styles.inputBox}>
                <MaterialCommunityIcons name="account" size={24} color="#166534" />
                <TextInput
                  style={styles.input}
                  placeholder="Username or Email"
                  value={username}
                  onChangeText={setUsername}
                  placeholderTextColor="#16653488"
                />
              </View>

              <View style={styles.inputBox}>
                <MaterialCommunityIcons name="cellphone" size={24} color="#166534" />
                <TextInput
                  style={styles.input}
                  placeholder="Phone Number"
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={setPhone}
                  placeholderTextColor="#16653488"
                />
              </View>

              <View style={styles.inputBox}>
                <MaterialCommunityIcons name="lock" size={24} color="#166534" />
                <TextInput
                  style={styles.input}
                  placeholder="Password"
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                  placeholderTextColor="#16653488"
                />
                <Ionicons name="eye-outline" size={22} color="#16653488" />
              </View>

              <View style={styles.optionsRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Checkbox value={rememberMe} onValueChange={setRememberMe} color="#22c55e" />
                  <Text style={styles.optionText}> Remember Me</Text>
                </View>
                <TouchableOpacity>
                  <Text style={styles.optionLink}>Forgot?</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[styles.loginBtn, loading && { backgroundColor: '#14532d' }]}
                onPress={handleSignup}
                disabled={loading}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.loginText}>Login</Text>}
              </TouchableOpacity>

              <View style={styles.footerRow}>
                <Text style={styles.optionText}>Don't have an account?</Text>
                <TouchableOpacity onPress={() => router.push('/Register')}>
                  <Text style={styles.signupLink}> Sign up</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  card: {
    width: '100%',
    maxWidth: 420,
    padding: 30,
    borderRadius: 30,
    backgroundColor: '#ffffffcc',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  logo: {
    width: 80,
    height: 80,
    resizeMode: 'contain',
    alignSelf: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#14532d',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#166534cc',
    textAlign: 'center',
    marginBottom: 24,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    paddingHorizontal: 14,
    marginBottom: 16,
    height: 54,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingLeft: 10,
    color: '#166534',
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  optionText: { fontSize: 15, color: '#14532d' },
  optionLink: { fontWeight: 'bold', color: '#166534' },
  loginBtn: {
    backgroundColor: '#16a34a',
    padding: 16,
    borderRadius: 30,
    alignItems: 'center',
  },
  loginText: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  signupLink: { fontWeight: 'bold', fontSize: 15, color: '#166534', textDecorationLine: 'underline' },
});

export const options = {
  tabBarStyle: { display: 'none' },
  tabBarButton: () => null,
};