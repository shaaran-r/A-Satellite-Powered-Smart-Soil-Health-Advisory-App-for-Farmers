import ee
import geemap

# Initialize Earth Engine
ee.Authenticate()
ee.Initialize(project='kinetic-guild-437017-t2')

# GeoJSON field boundary from TN GIS
geojson_polygon = {
    "type": "Polygon",
    "coordinates": [[
        [78.74061845033077, 10.82519898630511],
        [78.74065809868631, 10.825252324607654],
        [78.74107248697085, 10.825259447784035],
        [78.74145304338296, 10.825258549359763],
        [78.74145454159171, 10.825210094871963],
        [78.74145682304193, 10.824412738730096],
        [78.74141625740516, 10.82440863768139],
        [78.74063398741568, 10.824393022132144],
        [78.74062501726563, 10.82436632440195],
        [78.74060639255175, 10.824421698280918],
        [78.74061845033077, 10.82519898630511]
    ]]
}

aoi = ee.Geometry.Polygon(geojson_polygon['coordinates'])

# Load latest cloud-free Sentinel-2 image
sentinel = ee.ImageCollection("COPERNICUS/S2_SR") \
    .filterBounds(aoi) \
    .filterDate('2024-12-01', '2025-06-15') \
    .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 10)) \
    .median().clip(aoi)

# Vegetation & Soil Quality Indices
ndvi = sentinel.normalizedDifference(['B8', 'B4']).rename('NDVI')
ndwi = sentinel.normalizedDifference(['B3', 'B8']).rename('NDWI')
gci  = sentinel.expression('(B8 / B3) - 1', {
    'B8': sentinel.select('B8'),
    'B3': sentinel.select('B3')
}).rename('GCI')
evi = sentinel.expression(
    '2.5 * ((NIR - RED) / (NIR + 6 * RED - 7.5 * BLUE + 1))', {
        'NIR': sentinel.select('B8'),
        'RED': sentinel.select('B4'),
        'BLUE': sentinel.select('B2')
    }).rename('EVI')
savi = sentinel.expression(
    '((1 + L) * (NIR - RED)) / (NIR + RED + L)', {
        'NIR': sentinel.select('B8'),
        'RED': sentinel.select('B4'),
        'L': ee.Number(0.5)
    }).rename('SAVI')

# Visualization settings
rgb_viz = {'min': 0, 'max': 3000, 'bands': ['B4', 'B3', 'B2']}
index_palette = {
    'NDVI': ['white', 'green'],
    'NDWI': ['brown', 'blue'],
    'GCI': ['white', 'darkgreen'],
    'EVI': ['black', 'lime'],
    'SAVI': ['yellow', 'darkgreen']
}

# Highlight top percentile zones as centroids
def highlight_hotspots(index_img, label, threshold_pct=5):
    scaled = index_img.multiply(1000).toInt16().rename(label)
    threshold = scaled.reduceRegion(
        reducer=ee.Reducer.percentile([100 - threshold_pct]),
        geometry=aoi,
        scale=10,
        bestEffort=True
    ).get(label).getInfo()

    mask = scaled.gt(threshold)
    masked = scaled.updateMask(mask)

    return masked.reduceToVectors(
        geometry=aoi,
        geometryType='centroid',
        reducer=ee.Reducer.countEvery(),
        scale=10,
        maxPixels=1e8
    )

# Create map
Map = geemap.Map(center=[10.8248, 78.7411], zoom=18, basemap='SATELLITE')
Map.addLayer(sentinel, rgb_viz, "True Color (RGB)")

# Add index layers and hotspot markers
indices = {'NDVI': ndvi, 'NDWI': ndwi, 'GCI': gci, 'EVI': evi, 'SAVI': savi}
colors = {'NDVI': 'green', 'NDWI': 'blue', 'GCI': 'orange', 'EVI': 'purple', 'SAVI': 'brown'}

for label, image in indices.items():
    Map.addLayer(image, {'min': 0, 'max': 1, 'palette': index_palette[label]}, f"{label} Layer")
    points = highlight_hotspots(image, label)
    Map.addLayer(points, {'color': colors[label]}, f"High {label} Zones")

# Add only boundary vertices as red dots
coords = geojson_polygon['coordinates'][0]
vertex_points = ee.FeatureCollection([
    ee.Feature(ee.Geometry.Point(lon, lat)) for lon, lat in coords
])
Map.addLayer(vertex_points, {
    'color': 'red',
    'pointSize': 6,
    'pointShape': 'circle'
}, "Boundary Vertices")

Map.addLayerControl()
Map