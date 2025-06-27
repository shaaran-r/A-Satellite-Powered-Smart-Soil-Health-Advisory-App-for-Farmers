# Import dependencies
import ee
import datetime
import sys
import json

# Authenticate and initialize Earth Engine
ee.Authenticate()
ee.Initialize(project='kinetic-guild-437017-t2')

def main():
    # Accept coordinates as JSON string from sys.argv[1]
    if len(sys.argv) < 2:
        print(json.dumps({"error": "No coordinates provided"}))
        sys.exit(1)
    try:
        geojson_polygon = json.loads(sys.argv[1])
        if geojson_polygon.get('type') != 'Polygon' or not geojson_polygon.get('coordinates'):
            raise ValueError('Invalid GeoJSON Polygon')
    except Exception as e:
        print(json.dumps({"error": f"Invalid input: {str(e)}"}))
        sys.exit(1)

    aoi = ee.Geometry.Polygon(geojson_polygon['coordinates'])

    # Load Sentinel-2 and clip
    sentinel = ee.ImageCollection("COPERNICUS/S2_SR") \
        .filterBounds(aoi) \
        .filterDate('2025-01-01', '2025-06-30') \
        .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 10)) \
        .median() \
        .clip(aoi)

    # Add indices: NDVI, NDWI, BSI
    def add_indices(img):
        ndvi = img.normalizedDifference(['B8', 'B4']).rename('NDVI')
        ndwi = img.normalizedDifference(['B3', 'B8']).rename('NDWI')
        bsi = img.expression(
            "((B11 + B4) - (B8 + B2)) / ((B11 + B4) + (B8 + B2))", {
                'B11': img.select('B11'),
                'B4': img.select('B4'),
                'B8': img.select('B8'),
                'B2': img.select('B2')
            }).rename('BSI')
        return img.addBands([ndvi, ndwi, bsi])

    sentinel = add_indices(sentinel)

    # Reduce to region to get index values
    stats = sentinel.reduceRegion(
        reducer=ee.Reducer.mean(),
        geometry=aoi,
        scale=10,
        maxPixels=1e8
    ).getInfo()

    ndvi = stats.get("NDVI", None)
    ndwi = stats.get("NDWI", None)
    bsi = stats.get("BSI", None)

    # AI logic to interpret scores
    def interpret_index(ndvi, ndwi, bsi):
        report = "🧠 AI Soil Health Diagnosis\n"
        report += "──────────────────────────────\n"
        report += f"📅 Period: Jan 2025 to June 2025\n\n"
        report += f"NDVI (Vegetation):     {ndvi:.4f}\n"
        report += f"NDWI (Moisture):       {ndwi:.4f}\n"
        report += f"BSI  (Bare Soil):      {bsi:.4f}\n\n"

        if ndvi > 0.6:
            veg_status = "🌿 Excellent vegetation cover"
        elif ndvi > 0.4:
            veg_status = "🌾 Moderate green coverage"
        elif ndvi > 0.2:
            veg_status = "🍂 Sparse vegetation (improvable)"
        else:
            veg_status = "🪨 Bare or degraded land"

        if ndwi > 0.1:
            water_status = "💧 Soil is well-moisturized"
        elif ndwi > 0:
            water_status = "🌫️ Slight moisture, monitor irrigation"
        else:
            water_status = "🔥 Soil is dry — needs watering"

        if bsi > 0.5:
            soil_status = "🟤 High bare soil — risk of erosion"
        elif bsi > 0.3:
            soil_status = "🟫 Moderate soil exposure"
        else:
            soil_status = "🟩 Good soil cover"

        summary = {
            "vegetation": veg_status,
            "moisture": water_status,
            "soil": soil_status
        }

        # Recommendations
        recommendations = []
        if ndvi < 0.4:
            recommendations.append("🌱 Grow green manure or legume cover crops")
        if ndwi < 0:
            recommendations.append("💧 Install drip or sprinkler irrigation")
        if bsi > 0.4:
            recommendations.append("🌿 Apply compost/mulch to reduce bare patches")
            recommendations.append("🚜 Avoid excessive tilling; try minimum-till methods")
        recommendations.append("🧬 Use microbial biofertilizers to boost soil health")

        targets = {
            "NDVI": "> 0.6",
            "NDWI": "> 0.1",
            "BSI": "< 0.3"
        }

        return {
            "ndvi": ndvi,
            "ndwi": ndwi,
            "bsi": bsi,
            "summary": summary,
            "recommendations": recommendations,
            "targets": targets,
            "improvement_time_days": "90–120"
        }

    if ndvi is None or ndwi is None or bsi is None:
        print(json.dumps({"error": "Could not compute indices"}))
        sys.exit(1)

    result = interpret_index(ndvi, ndwi, bsi)
    print(json.dumps(result))

if __name__ == "__main__":
    main()