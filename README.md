# 🌱 Smart Soil Sentinel - Team 16 🚀

**A Satellite-Powered Soil Health & Advisory App for Farmers**

---

## 🧠 Overview

**Smart Soil Sentinel** is an innovative mobile application that empowers farmers by providing real-time, location-specific soil quality analysis and agricultural recommendations **without using any IoT devices or external soil test kits**.

Powered by **satellite remote sensing**, **NDVI/NDWI/BSI indices**, and **AI-driven insights**, this app revolutionizes the way farmers understand their land and take actionable decisions – all from their smartphone.

> 📡 One GPS point is all we need to deliver soil intelligence to your field.

---

## 🔥 Why It Matters

- 🚫 No expensive hardware required  
- 🌾 Targeted recommendations based on **actual soil and vegetation condition**  
- 🌐 Accessible to **remote, small, and marginal farmers**  
- 📲 Bilingual interface (Tamil + English)  
- 💸 Promotes sustainable and profitable agriculture  

---

## 📱 Features

| Feature                             | Description                                                                 |
|-------------------------------------|-----------------------------------------------------------------------------|
| 🛰️ Satellite Soil Analysis         | Uses Sentinel-2 imagery to derive indices like NDVI, NDWI, BSI              |
| 🌿 NDVI/NDWI Trends                 | Shows 10-day NDVI trend graphs and vegetation health scoring                |
| 🧪 Smart Soil Classification        | Classifies soil type (Alluvial, Black, Red, Clay) using AI image analysis   |
| 📍 Field Boundary Detection         | Detects farm plot using a single GPS point or drawing                       |
| 🧑‍🌾 Fertilizer & Crop Advice      | Personalized advice based on soil quality, moisture, and salinity          |
| 🌐 Bilingual UX                     | Fully translated Tamil-English UI                                           |
| 🗺️ Interactive Map                 | Zoomable satellite view of user's farm with polygon overlays and insights  |
| 🔔 Alerts & Monitoring              | Notifies farmers of vegetation loss, water stress, and soil dryness        |

---

## 🧪 Indices Used

| Index | Full Form                          | Purpose                               |
|-------|------------------------------------|---------------------------------------|
| NDVI  | Normalized Difference Vegetation Index | Detects plant health                  |
| NDWI  | Normalized Difference Water Index     | Detects soil moisture / water content |
| BSI   | Bare Soil Index                      | Detects exposed soil areas            |
| SBI   | Soil Brightness Index                | Identifies degraded or eroded soil    |
| NMDI  | Normalized Multiband Drought Index   | Used in dryness and drought analysis  |

---
team_16-main/
│
├── android/                  # Native Android files
├── assets/                   # Images, fonts
├── components/               # UI components (cards, toggles, loaders)
├── screens/                  # Screen UIs (Home, Map, Profile)
├── services/                 # API handlers (GEE, Firebase, Soil AI)
├── locales/                  # Tamil/English translation files
├── app.json                  # Expo configuration
├── package.json              # Dependencies
├── tsconfig.json             # TypeScript settings
└── README.md                 # This file

---

## 🛠️ Tech Stack

- **Frontend**: React Native + Expo + TypeScript  
- **Backend**: Firebase + Google Earth Engine  
- **Geospatial**: Sentinel-2 SR imagery (10m resolution), TN-GIS  
- **AI & Vision**: CNN-based soil type classification from images  
- **UX**: Tamil-English i18n, responsive map, smooth cards & buttons (Gen-Z ready)  

---

## ⚙️ Installation

### 📦 Prerequisites

- Node.js >= 18  
- Expo CLI: `npm install -g expo-cli`  
- Firebase credentials (for Firebase Auth & Firestore)  
- GEE & TN-GIS API access  

### 🚀 Steps

```bash
git clone https://github.com/team16/smart-soil-sentinel.git
cd smart-soil-sentinel
npm install
expo start
