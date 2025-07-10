import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useWeather } from '@/contexts/weatherContext';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import {
  LineChart,
  BarChart,
  PieChart,
} from 'react-native-chart-kit';
import {
  TrendingUp,
  TrendingDown,
  Download,
  Calendar,
  Activity,
  Droplets,
} from 'lucide-react-native';
import { useLanguage } from '@/contexts/LanguageContext';

const screenWidth = Dimensions.get('window').width;

export default function AnalyticsPage() {
  const { language } = useLanguage();
  const [selectedPeriod, setSelectedPeriod] = useState('30d');
  const { user } = useAuth();
  const { detailedForecast, insight, loading, error } = useWeather();

  // Sample NDVI data
  const ndviData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
      data: [0.3, 0.35, 0.42, 0.48, 0.45, 0.52],
      color: (opacity = 1) => `rgba(34, 197, 94, ${opacity})`,
      strokeWidth: 3,
    }],
  };

  // Sample irrigation data
  const irrigationData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    datasets: [{
      data: [120, 95, 140, 110],
      color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
      strokeWidth: 2,
    }],
  };

  // Sample soil health data
  const soilHealthData = [
    {
      name: 'Nitrogen',
      population: 75,
      color: '#22c55e',
      legendFontColor: '#374151',
    },
    {
      name: 'Phosphorus',
      population: 65,
      color: '#f59e0b',
      legendFontColor: '#374151',
    },
    {
      name: 'Potassium',
      population: 80,
      color: '#8b5cf6',
      legendFontColor: '#374151',
    },
  ];

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 2,
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(100, 116, 139, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: '#22c55e',
    },
  };

  const periods = [
    { key: '7d', label: language === 'ta' ? '7 நாட்கள்' : '7 Days' },
    { key: '30d', label: language === 'ta' ? '30 நாட்கள்' : '30 Days' },
    { key: '90d', label: language === 'ta' ? '90 நாட்கள்' : '90 Days' },
    { key: '1y', label: language === 'ta' ? '1 வருடம்' : '1 Year' },
  ];

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {language === 'ta' ? 'பண்ணை பகுப்பாய்வு' : 'Farm Analytics'}
        </Text>
        <TouchableOpacity style={styles.downloadButton}>
          <Download size={16} color="#ffffff" />
          <Text style={styles.downloadText}>
            {language === 'ta' ? 'அறிக்கை' : 'Report'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Period Selector */}
      <ScrollView
        horizontal
        style={styles.periodSelector}
        showsHorizontalScrollIndicator={false}
      >
        {periods.map((period) => (
          <TouchableOpacity
            key={period.key}
            style={[
              styles.periodButton,
              selectedPeriod === period.key && styles.periodButtonActive,
            ]}
            onPress={() => setSelectedPeriod(period.key)}
          >
            <Text
              style={[
                styles.periodText,
                selectedPeriod === period.key && styles.periodTextActive,
              ]}
            >
              {period.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Key Metrics */}
      <View style={styles.metricsSection}>
        <Text style={styles.sectionTitle}>
          {language === 'ta' ? 'முக்கிய அளவீடுகள்' : 'Key Metrics'}
        </Text>
        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <TrendingUp size={20} color="#22c55e" />
              <Text style={styles.metricLabel}>
                {language === 'ta' ? 'சராசரி NDVI' : 'Avg NDVI'}
              </Text>
            </View>
            <Text style={styles.metricValue}>{user?.ndvi?.toFixed(2)}</Text>
            <View style={styles.metricChange}>
              <TrendingUp size={12} color="#22c55e" />
              <Text style={[styles.changeText, { color: '#22c55e' }]}>-%</Text>
            </View>
          </View>

          <View style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <Droplets size={20} color="#3b82f6" />
              <Text style={styles.metricLabel}>
                {language === 'ta' ? 'நீர் பயன்பாடு' : 'Water Index'}
              </Text>
            </View>
            <Text style={styles.metricValue}>{user?.ndwi?.toFixed(2)}</Text>
            <View style={styles.metricChange}>
              <TrendingDown size={12} color="#ef4444" />
              <Text style={[styles.changeText, { color: '#ef4444' }]}>-%</Text>
            </View>
          </View>

          <View style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <Activity size={20} color="#8b5cf6" />
              <Text style={styles.metricLabel}>
                {language === 'ta' ? 'மண் ஆரோக்கியம்' : 'Soil Health'}
              </Text>
            </View>
            <Text style={styles.metricValue}>82%</Text>
            <View style={styles.metricChange}>
              <TrendingUp size={12} color="#22c55e" />
              <Text style={[styles.changeText, { color: '#22c55e' }]}>+5%</Text>
            </View>
          </View>
        </View>
      </View>

      {/* NDVI Trend Chart */}
      <View style={styles.chartSection}>
        <Text style={styles.chartTitle}>
          {language === 'ta' ? 'NDVI போக்கு' : 'NDVI Trend'}
        </Text>
        <View style={styles.chartContainer}>
          <LineChart
            data={ndviData}
            width={screenWidth - 32}
            height={220}
            chartConfig={chartConfig}
            bezier
            style={styles.chart}
          />
        </View>
      </View>

      {/* Irrigation Chart */}
      <View style={styles.chartSection}>
        <Text style={styles.chartTitle}>
          {language === 'ta' ? 'நீர்ப்பாசன வரலாறு' : 'Irrigation History'}
        </Text>
        <View style={styles.chartContainer}>
          <BarChart
            data={irrigationData}
            width={screenWidth - 32}
            height={220}
            chartConfig={{
              ...chartConfig,
              color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
            }}
            style={styles.chart}
          />
        </View>
      </View>

      {/* Soil Nutrients Pie Chart */}
      <View style={styles.chartSection}>
        <Text style={styles.chartTitle}>
          {language === 'ta' ? 'மண் ஊட்டச்சத்துக்கள்' : 'Soil Nutrients'}
        </Text>
        <View style={styles.chartContainer}>
          <PieChart
            data={soilHealthData}
            width={screenWidth - 32}
            height={220}
            chartConfig={chartConfig}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            style={styles.chart}
          />
        </View>
      </View>

      {/* Insights */}
      <View style={styles.insightsSection}>
        <Text style={styles.sectionTitle}>
          {language === 'ta' ? 'நுண்ணறிவுகள்' : 'Insights'}
        </Text>
        <View style={styles.insightCard}>
          <TrendingUp size={16} color="#22c55e" />
          <View style={styles.insightContent}>
            <Text style={styles.insightTitle}>
              {language === 'ta' ? 'நல்ல வளர்ச்சி' : 'Good Growth Trend'}
            </Text>
            <Text style={styles.insightText}>
              {language === 'ta'
                ? 'உங்கள் பயிர்கள் கடந்த மாதத்தை விட 12% சிறப்பாக வளர்ச்சி அடைந்துள்ளன'
                : 'Your crops are showing 12% better growth compared to last month'
              }
            </Text>
          </View>
        </View>

        <View style={styles.insightCard}>
          <Droplets size={16} color="#3b82f6" />
          <View style={styles.insightContent}>
            <Text style={styles.insightTitle}>
              {language === 'ta' ? 'நீர் சேமிப்பு' : 'Water Efficiency'}
            </Text>
            <Text style={styles.insightText}>
              {language === 'ta'
                ? 'திறமையான நீர்ப்பாசன முறையால் 8% நீர் சேமித்துள்ளீர்கள்'
                : 'You have saved 8% water through efficient irrigation practices'
              }
            </Text>
          </View>
        </View>

        <View style={styles.insightCard}>
          <Activity size={16} color="#f59e0b" />
          <View style={styles.insightContent}>
            <Text style={styles.insightTitle}>
              {language === 'ta' ? 'உரம் பரிந்துரை' : 'Fertilizer Recommendation'}
            </Text>
            <Text style={styles.insightText}>
              {language === 'ta'
                ? 'பாஸ்பரஸ் அளவு குறைவாக உள்ளது. அடுத்த வாரம் உரமிடுங்கள்'
                : 'Phosphorus levels are low. Consider fertilizing next week'
              }
            </Text>
          </View>
        </View>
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
  downloadButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  downloadText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  periodSelector: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  periodButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  periodButtonActive: {
    backgroundColor: '#22c55e',
    borderColor: '#22c55e',
  },
  periodText: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  periodTextActive: {
    color: '#ffffff',
  },
  metricsSection: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  metricCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  metricLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  metricChange: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  changeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  chartSection: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 12,
  },
  chartContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chart: {
    borderRadius: 12,
  },
  insightsSection: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  insightCard: {
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    gap: 12,
  },
  insightContent: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  insightText: {
    fontSize: 12,
    color: '#64748b',
    lineHeight: 16,
  },
});