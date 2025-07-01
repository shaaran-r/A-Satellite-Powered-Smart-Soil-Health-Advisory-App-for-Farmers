# Import dependencies
import ee
import datetime
import sys
import json

# Authenticate and initialize Earth Engine
ee.Authenticate()
ee.Initialize(project='kinetic-guild-437017-t2')

def main():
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

    sentinel = ee.ImageCollection("COPERNICUS/S2_SR") \
        .filterBounds(aoi) \
        .filterDate('2025-01-01', '2025-06-30') \
        .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 10)) \
        .median() \
        .clip(aoi)

    dem = ee.Image("USGS/SRTMGL1_003").clip(aoi)
    slope = ee.Terrain.slope(dem).rename("slope")

    def add_indices(img):
        ndvi = img.normalizedDifference(['B8', 'B4']).rename('NDVI')
        ndwi = img.normalizedDifference(['B3', 'B8']).rename('NDWI')
        bsi = img.expression("((B11 + B4) - (B8 + B2)) / ((B11 + B4) + (B8 + B2))", {
            'B11': img.select('B11'),
            'B4': img.select('B4'),
            'B8': img.select('B8'),
            'B2': img.select('B2')
        }).rename('BSI')

        nmdi = img.expression("((B8 - (B11 - B12)) / (B8 + (B11 - B12)))", {
            'B8': img.select('B8'),
            'B11': img.select('B11'),
            'B12': img.select('B12')
        }).rename('NMDI')

        si1 = img.expression("B11 / B8", {
            'B11': img.select('B11'),
            'B8': img.select('B8')
        }).rename('SI1')

        erosion = img.expression("(BSI * slope) / NDVI", {
            'BSI': bsi,
            'slope': slope,
            'NDVI': ndvi
        }).rename('ErosionIndex')

        return img.addBands([ndvi, ndwi, bsi, nmdi, si1, erosion])

    sentinel = add_indices(sentinel).addBands(slope)

    stats = sentinel.reduceRegion(
        reducer=ee.Reducer.mean(),
        geometry=aoi,
        scale=10,
        maxPixels=1e9
    ).getInfo()

    def interpret(stats):
        try:
            ndvi = stats.get("NDVI")
            ndwi = stats.get("NDWI")
            bsi = stats.get("BSI")
            nmdi = stats.get("NMDI")
            si1 = stats.get("SI1")
            erosion = stats.get("ErosionIndex")
            slope_val = stats.get("slope")

            def safe_cmp(val, threshold, op):
                if val is None:
                    return False
                try:
                    return op(val, threshold)
                except Exception:
                    return False

            import operator

            report = {
                "ndvi": ndvi,
                "ndwi": ndwi,
                "bsi": bsi,
                "nmdi": nmdi,
                "salinity_index_si1": si1,
                "erosion_risk_index": erosion,
                "slope": slope_val,
                "summary": {
                    "vegetation": "🌿 Excellent" if safe_cmp(ndvi, 0.6, operator.gt) else
                                  "🌾 Moderate" if safe_cmp(ndvi, 0.4, operator.gt) else
                                  "🍂 Sparse" if safe_cmp(ndvi, 0.2, operator.gt) else "🪨 Poor",
                    "moisture": "💧 Moist" if safe_cmp(ndwi, 0.1, operator.gt) else
                                "🌫️ Slight" if safe_cmp(ndwi, 0, operator.gt) else "🔥 Dry",
                    "bare_soil": "🟤 High" if safe_cmp(bsi, 0.5, operator.gt) else
                                 "🟫 Moderate" if safe_cmp(bsi, 0.3, operator.gt) else "🟩 Good",
                    "erosion_risk": "⚠️ High" if safe_cmp(erosion, 0.6, operator.gt) else
                                    "⚠️ Medium" if safe_cmp(erosion, 0.3, operator.gt) else "✅ Low",
                    "salinity": "🚫 High" if safe_cmp(si1, 1.2, operator.gt) else
                                "⚠️ Slight" if safe_cmp(si1, 1.0, operator.gt) else "✅ Normal"
                },
                "note": "SOC, Fertility, NPK, Temperature are model-based predictions and require additional input datasets or ML models.",
                "recommendations": [
                    "🌱 Consider cover crops to improve NDVI" if ndvi is not None and ndvi < 0.4 else None,
                    "💧 Improve irrigation" if ndwi is not None and ndwi < 0 else None,
                    "🌿 Add organic mulch to reduce BSI" if bsi is not None and bsi > 0.4 else None,
                    "🚜 Use contour ploughing to reduce erosion" if erosion is not None and erosion > 0.4 else None,
                    "🧪 Check soil EC to confirm salinity" if si1 is not None and si1 > 1.1 else None
                ],
                "targets": {
                    "NDVI": "> 0.6",
                    "NDWI": "> 0.1",
                    "BSI": "< 0.3",
                    "NMDI": "> 0.5",
                    "SI1": "< 1.0"
                }
            }

            # Clean nulls
            report["recommendations"] = [r for r in report["recommendations"] if r]

            return report

        except Exception as e:
            return {"error": f"Failed to interpret results: {str(e)}"}

    result = interpret(stats)
    print(json.dumps(result))

if __name__ == "__main__":
    main()

