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

## 📱 App Features

| Feature                             | Description                                                                 |
|-------------------------------------|-----------------------------------------------------------------------------|
| 🛰️ Satellite Soil Analysis         | Uses Sentinel-2 imagery to derive indices like NDVI, NDWI, BSI              |
| 🌿 NDVI/NDWI Trends                 | Shows 10-day NDVI trend graphs and vegetation health scoring                |
| 🧪 Smart Soil Classification        | Classifies soil type (Alluvial, Black, Red, Clay) using AI image analysis   |
| 📍 Field Boundary Detection         | Detects farm plot using a single GPS point or polygon drawing               |
| 🧑‍🌾 Fertilizer & Crop Advice      | Personalized advice based on soil quality, moisture, and salinity          |
| 💬 Get Advisory (Agri LLM)         | Chat with a specialized large language model trained for agriculture        |
| 💳 Credit Score of Land            | Innovative credit scoring model that determines farmer loan eligibility     |
| 🌦️ Weather Forecast                | Predicts short-term weather for the land’s exact location                   |
| 🗺️ Bilingual UX (தமிழ் + English) | Easy switch between Tamil and English interfaces                           |
| 🔔 Alerts & Monitoring              | Notifies farmers of vegetation loss, water stress, and soil dryness        |

---

## 🧠 Innovation Highlights

- 📌 **No IoT devices needed** — just a smartphone and a GPS or pin on the map.
- 🗺️ **Land Size from TNGIS** — fetches official plot size and boundaries using government land records.
- 🧠 **Agri LLM Chatbot** — first-of-its-kind large language model trained on Indian agri practices, Govt schemes, profit-boosting ideas, and land-specific guidance.
- 📊 **Credit Score Model** — land-based credit scoring from 1 to 10, helps farmers unlock **Govt schemes** and loans directly from the app.
- 🔄 **Dynamic Recommendation Engine** — suggests **crop type**, **treatment**, **fertilizer**, and **soil improvement ideas** automatically.
- 🌾 **Farmer-first design** — low bandwidth, mobile-friendly, bilingual, touch-ready.

---

## 📌 How It Works

1. **User opens the app** and allows GPS or pins their farm location.
2. Based on coordinates:
   - The farm plot is retrieved using **Tamil Nadu GIS data** (patta info, size, shape).
   - Sentinel-2 satellite images are fetched for the field boundary.
3. Several **indices are computed**:
   - NDVI (crop health)
   - NDWI (moisture)
   - BSI/SBI (soil erosion/dryness)
   - Soil Type (via CNN image classifier)
4. A complete **soil health report** is generated, which includes:
   - 🌿 NDVI trend chart
   - 🧪 Soil pH, type, salinity, erosion level
   - 💳 Credit Score (1–10), eligible Govt schemes
   - 🌱 Fertilizer & crop recommendation
   - 🌦️ Weather Forecast

---

## 🔍 Use Cases

- 🧑‍🌾 Farmers get real-time, land-specific advice without soil testing.
- 🏦 Financial institutions can pre-screen loan eligibility.
- 🛰️ Agriculture departments can monitor crop stress across regions.
- 🌱 NGOs and agronomists can study soil degradation and plan intervention.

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
