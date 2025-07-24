# 🌱 A Satellite-Powered Smart Soil Health & Advisory App for Farmers

## 🧠 Overview

**YARSH** is an innovative mobile application that empowers farmers by providing real-time, location-specific soil quality analysis and agricultural recommendations **without using any IoT devices or external soil test kits**.

Powered by **satellite remote sensing**, **NDVI/NDWI/BSI indices**, and **AI-driven insights**, this app revolutionizes the way farmers understand their land and take actionable decisions – all from their smartphone.

> 📡 One GPS point is all we need to deliver soil intelligence to your field.

---
# 📱 Android Application - APK Release

This repository contains the APK release of the Android application.

## 🔗 APK Download

Click the link below to download the latest version of the APK:

👉 [Download APK](https://drive.google.com/file/d/1doPksxNl8JvBrsH_cYQp8iGVy5nOPUE4/view?usp=sharing)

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

## 🌐 Useful Resources & Tools

Here are the key platforms, datasets, and APIs that power our innovation in satellite-driven soil analysis and AI-based farmer advisory.

---

### 🛰️ Geospatial & Satellite Data Platforms

| Tool / Website | Purpose | Link |
|----------------|---------|------|
| 🌍 **Google Earth Engine** | High-scale NDVI, vegetation, and spectral analysis | [Visit Site](https://developers.google.com/earth-engine) |
| 🛰️ **Sentinel-2 (Copernicus Hub)** | Access multispectral data for soil & crop monitoring | [Visit Site](https://scihub.copernicus.eu/dhus) |
| 🌐 **USGS EarthExplorer** | Download Landsat, DEM, and global remote sensing data | [Visit Site](https://earthexplorer.usgs.gov/) |
| 🗺️ **TNGIS – Tamil Nadu GIS Portal** | Tamil Nadu land plot boundaries & cadastral maps | [Visit Site](https://tngis.tn.gov.in/) |

> 💡 **Use Case:** Extract farmer-specific plot boundaries from TNGIS, clip Sentinel-2 imagery in Earth Engine, and compute indices like NDVI, NDWI, and soil type for that region.

---

### 🌱 Soil, Crop & Agronomy Knowledge

| Source | Description | Link |
|--------|-------------|------|
| 🌱 **SoilGrids (ISRIC)** | Global soil property maps (pH, organic carbon, etc.) | [Visit Site](https://soilgrids.org/) |
| 🧪 **NBSS&LUP – ICAR Soil Atlas** | Indian soil classification and fertility zones | [Visit Site](https://www.nbsslup.in/) |
| 📚 **ICAR Portal** | Government agronomy research and crop guidelines | [Visit Site](https://icar.org.in/) |

> 🔍 **Use Case:** Determine the best crops and treatments based on the classified soil type and estimated pH from Earth observation data.

---

### 🌦️ Weather APIs & Forecast Systems

| Tool | Purpose | Link |
|------|---------|------|
| ☁️ **OpenWeatherMap API** | 5-day forecasts, rainfall warnings, UV, and temperature | [Visit Site](https://openweathermap.org/api) |
| ⚡ **IMD – Indian Meteorological Department** | Official rainfall & agro-weather bulletins | [Visit Site](https://mausam.imd.gov.in/) |

> 🌧️ **Weather-Linked Advisory:** Alert farmers about fertilizer application, pest sprays, or sowing delays based on upcoming weather.

---

### 💳 Financial Support & Government Schemes

| Scheme | Description | Link |
|--------|-------------|------|
| 💳 **PM-Kisan KCC** | Credit access via Kisan Credit Card (KCC) | [Visit Site](https://pmkisan.gov.in/kcc.aspx) |
| 🏗️ **Agri Infrastructure Fund (AIF)** | Capital support for post-harvest and storage infra | [Visit Site](https://agriinfra.dac.gov.in/) |
| 🌾 **TN Crop Loan Scheme** | Regional support for Tamil Nadu farmers | [Visit Site](https://www.agri.tn.gov.in/Home/Schemes) |

> 💰 **Used in Credit Engine:** Farmers’ land quality determines loan eligibility, and they're shown real-time matching schemes.

---

### 🤖 AI & Model Deployment Tools

| Tool | Description | Link |
|------|-------------|------|
| 🧠 **Hugging Face Transformers** | Build and fine-tune LLMs for agri-advisory | [Visit Site](https://huggingface.co/transformers/) |
| 🧾 **OpenAI GPT API** | Generate advisory responses from a tuned LLM | [Visit Site](https://platform.openai.com/docs) |
| 🧩 **LangChain** | Framework for building AI apps with memory, retrieval, and chaining | [Visit Site](https://www.langchain.com/) |

> 🗣️ **Agri LLM Usage:** Combines real-time land data with retrieval-augmented generation (RAG) to answer farmer-specific queries.

---

### 📦 Developer APIs & Docs (Optional Integrations)

- 🔐 [Firebase Authentication](https://firebase.google.com/docs/auth)
- 📍 [Mapbox / Google Maps SDK](https://docs.mapbox.com/react-native/) – For farm boundary visualizations
- 📊 [Chart.js / Recharts](https://recharts.org/en-US) – NDVI and soil index trend graphs

---

## 💡 How We Use These

> All data sources above are integrated into the platform in an **end-to-end AI pipeline**, where:
> 1. 🌐 Land boundaries are extracted via TNGIS.
> 2. 🛰️ Satellite data is clipped and processed via Earth Engine.
> 3. 📊 Soil, crop, and NDVI insights are extracted.
> 4. 🤖 Agri LLM gives advisory based on land status.
> 5. 💳 Credit score is generated and linked to subsidy portals.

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
```
Backend setup 
```bash
cd backend
npm install
npm install dotenv
pip install earthengine-api geemap rasterio pillow numpy
node server.js
```

