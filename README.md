# 🌱 A Satellite-Powered Smart Soil Health & Advisory App for Farmers🚀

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
| 🧠 LLM-Based Agri Assistant         | Gives live advisory + schemes based on user’s soil status                  |
| 💳 Soil Credit Scoring             | Predicts loan eligibility and support schemes based on land quality        |

---

## 🛠️ Tech Stack

- **Frontend**: React Native + Expo + TypeScript  
- **Backend**: Firebase + Google Earth Engine  
- **Geospatial**: Sentinel-2 SR imagery (10m resolution), TN-GIS  
- **AI & Vision**: CNN-based soil type classification from images  
- **UX**: Tamil-English i18n, responsive map, smooth cards & buttons (Gen-Z ready)  

---

## 🙌 How It Helps Farmers

- 🚜 Instant and low-cost soil diagnostics
- 📈 Boosts productivity by suggesting the **right crop for the right soil**
- 💸 Financial aid made easier through automated eligibility checks
- 🌾 Promotes sustainable practices with smart LLM recommendations
- 🗺️ Farmer-friendly UI in local languages (Tamil & English)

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
