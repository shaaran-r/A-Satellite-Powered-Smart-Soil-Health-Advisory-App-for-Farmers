import json, os
import ee
import geemap
# from PIL import Image
# import rasterio
# import numpy as np

ee.Authenticate()
ee.Initialize(project='kinetic-guild-437017-t2')

with open('geo_boundaries.json') as f:
    geo_data = json.load(f)

# def save_tif_as_png(tif_path, png_path):
#     ... (function removed)

for entry in geo_data:
    key = entry['key']
    lat, lon = entry['centroid'].split(',')
    coords = entry['geojson']['coordinates']
    aoi = ee.Geometry.Polygon(coords)

    # Load Sentinel image
    img = ee.ImageCollection("COPERNICUS/S2_SR") \
        .filterBounds(aoi) \
        .filterDate('2024-12-01', '2025-06-15') \
        .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 10)) \
        .median().clip(aoi)

    # Indices
    ndvi = img.normalizedDifference(['B8', 'B4']).rename('NDVI')
    gci = img.expression('(B8 / B3) - 1', {
        'B8': img.select('B8'),
        'B3': img.select('B3')
    }).rename('GCI')

    # Mean values
    stats = ee.Image.cat([ndvi, gci]).reduceRegion(
        reducer=ee.Reducer.mean(),
        geometry=aoi,
        scale=10,
        bestEffort=True
    ).getInfo()

    print(f"\n📌 {key}")
    print(f"NDVI: {stats.get('NDVI'):.4f}, GCI: {stats.get('GCI'):.4f}")

    # Export images
    os.makedirs("outputs", exist_ok=True)
    rgb_path = f"outputs/truecolor_{lat}_{lon}.tif"
    ndvi_path = f"outputs/ndvi_{lat}_{lon}.tif"

    geemap.ee_export_image(
        img.select(['B4', 'B3', 'B2']),
        filename=rgb_path,
        scale=10,
        region=aoi,
        file_per_band=False
    )

    geemap.ee_export_image(
        ndvi.visualize(min=0, max=1, palette=["white", "green"]),
        filename=ndvi_path,
        scale=10,
        region=aoi,
        file_per_band=False
    )

    print(f"✅ Saved:\n- {rgb_path}\n- {ndvi_path}")
