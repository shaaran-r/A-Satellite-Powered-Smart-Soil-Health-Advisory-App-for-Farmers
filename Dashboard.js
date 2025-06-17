import React from 'react';
import { SafeAreaView, StyleSheet, Text, View, Image, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';

const Dashboard = () => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.scrollViewContent}>
        {/* Header */}
        <View style={styles.headerContainer}>
          <Text style={styles.dashboardTitle}>Dashboard</Text>
          <View style={styles.locationContainer}>
            <Ionicons name="location-sharp" size={16} color="#FFF" />
            <Text style={styles.locationText}>Kelambakkam</Text>
          </View>
        </View>

        {/* My Farm Card */}
        <View style={styles.card}>
          <View style={styles.cardContent}>
            <View>
              <Text style={styles.cardTitle}>My Farm</Text>
              <Text style={styles.farmName}>Lakeside Farm</Text>
              <Text style={styles.farmDetails}>52 ha Tamil Nadu</Text>
            </View>
            <Image source={require('./assets/image 1.png')} style={styles.farmMapImage} />
          </View>
        </View>

        {/* Crop Health Card */}
        <View style={styles.card}>
          <View style={styles.cardContent}>
            <View>
              <Text style={styles.cardTitle}>Crop Health</Text>
              <Text style={styles.cropHealthValue}>NDVI 0.76</Text>
            </View>
            <Image source={require('./assets/image 2.png')} style={styles.cropHealthImage} />
          </View>
        </View>

        {/* Soil Info Card */}
        <View style={styles.card}>
          <View style={styles.cardContent}>
            <View>
              <Text style={styles.cardTitle}>Soil Info</Text>
              <Text style={styles.soilInfoValue}>Clay</Text>
            </View>
            <Text style={styles.soilInfoPh}>7.4</Text>
          </View>
        </View>

        {/* Latest Recommendation Card */}
        <View style={styles.card}>
          <View style={styles.cardContent}>
            <View>
              <Text style={styles.cardTitle}>Latest Recommendation</Text>
              <Text style={styles.recommendationText}>Consider applying nitrogen fertilizer</Text>
            </View>
          </View>
        </View>

        {/* Weather Forecast Card */}
        <View style={styles.card}>
          <View style={styles.cardContentWeather}>
            <Text style={styles.cardTitle}>Weather Forecast</Text>
            <View style={styles.weatherDetailsContainer}>
              {/* Day 1 */}
              <View style={styles.weatherDay}>
                <Ionicons name="cloudy-outline" size={30} color="#6B7B6B" />
                <Text style={styles.tempHigh}>34°</Text>
                <Text style={styles.tempLow}>25°</Text>
              </View>
              {/* Day 2 */}
              <View style={styles.weatherDay}>
                <Ionicons name="rainy-outline" size={30} color="#6B7B6B" />
                <Text style={styles.tempHigh}>30°</Text>
                <Text style={styles.tempLow}>24°</Text>
              </View>
              {/* Day 3 */}
              <View style={styles.weatherDay}>
                <Ionicons name="thunderstorm-outline" size={30} color="#6B7B6B" />
                <Text style={styles.tempHigh}>31°</Text>
                <Text style={styles.tempLow}>27°</Text>
              </View>
              <Image source={require('./assets/image 3.png')} style={styles.weatherMapImage} />
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      <LinearGradient colors={['#8CA06C', '#2C5C2E']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.bottomNav}>
        <TouchableOpacity style={styles.navButton}>
          <Ionicons name="add-circle-outline" size={30} color="#FFF" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.navButton}>
          <FontAwesome5 name="chart-bar" size={24} color="#FFF" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.navButton}>
          <Ionicons name="chatbubble-ellipses-outline" size={28} color="#FFF" />
        </TouchableOpacity>
      </LinearGradient>

      <StatusBar style="light" />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#1A1A1A', // Dark background for the overall screen
  },
  scrollViewContent: {
    flex: 1,
    paddingHorizontal: 15,
    paddingTop: 20,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
    paddingHorizontal: 5,
  },
  dashboardTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2C5C2E',
    borderRadius: 20,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  locationText: {
    color: '#FFF',
    marginLeft: 5,
    fontSize: 14,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 15,
    marginBottom: 20,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardContentWeather: {
    // Specific styling for weather card if needed, otherwise similar to cardContent
  },
  cardTitle: {
    fontSize: 16,
    color: '#6B7B6B',
    marginBottom: 5,
  },
  farmName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2C5C2E',
    marginBottom: 5,
  },
  farmDetails: {
    fontSize: 14,
    color: '#6B7B6B',
  },
  farmMapImage: {
    width: 100,
    height: 100,
    borderRadius: 10,
  },
  cropHealthValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2C5C2E',
  },
  cropHealthImage: {
    width: 100,
    height: 100,
    borderRadius: 10,
  },
  soilInfoValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2C5C2E',
  },
  soilInfoPh: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2C5C2E',
    alignSelf: 'flex-end',
  },
  recommendationText: {
    fontSize: 16,
    color: '#2C5C2E',
    marginTop: 5,
  },
  weatherDetailsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginTop: 10,
  },
  weatherDay: {
    alignItems: 'center',
    marginRight: 15,
  },
  tempHigh: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C5C2E',
    marginTop: 5,
  },
  tempLow: {
    fontSize: 14,
    color: '#6B7B6B',
  },
  weatherMapImage: {
    width: 90,
    height: 90,
    borderRadius: 10,
    marginLeft: 10,
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 15,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  navButton: {
    padding: 10,
  },
});

export default Dashboard;
