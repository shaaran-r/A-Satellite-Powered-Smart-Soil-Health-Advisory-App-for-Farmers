import ee
import json
import sys
from datetime import datetime, timedelta

class GEEService:
    def __init__(self):
        """Initialize Google Earth Engine service"""
        try:
            # Initialize Earth Engine
            ee.Authenticate()
            ee.Initialize(project='annam-462810')
        except Exception as e:
            print(f"Error initializing GEE: {e}")
            sys.exit(1)

    def calculate_vegetation_indices(self, geojson_polygon, start_date, end_date):
        """Calculate vegetation indices for given polygon and date range"""
        try:
            # Convert GeoJSON to Earth Engine Geometry
            aoi = ee.Geometry.Polygon(geojson_polygon['coordinates'])
            
            # Load Sentinel-2 image collection
            sentinel = ee.ImageCollection("COPERNICUS/S2_SR") \
                .filterBounds(aoi) \
                .filterDate(start_date, end_date) \
                .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 10)) \
                .median().clip(aoi)
            
            # Calculate vegetation indices
            ndvi = sentinel.normalizedDifference(['B8', 'B4']).rename('NDVI')
            ndwi = sentinel.normalizedDifference(['B3', 'B8']).rename('NDWI')
            
            gci = sentinel.expression('(B8 / B3) - 1', {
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
            
            # Calculate statistics for each index
            indices = {'NDVI': ndvi, 'NDWI': ndwi, 'GCI': gci, 'EVI': evi, 'SAVI': savi}
            results = {}
            
            for name, index in indices.items():
                stats = index.reduceRegion(
                    reducer=ee.Reducer.mean().combine(
                        ee.Reducer.minMax(), '', True).combine(
                        ee.Reducer.stdDev(), '', True),
                    geometry=aoi,
                    scale=10,
                    bestEffort=True
                ).getInfo()
                
                results[name.lower()] = {
                    'mean': stats.get(f'{name}_mean', 0),
                    'min': stats.get(f'{name}_min', 0),
                    'max': stats.get(f'{name}_max', 0),
                    'std': stats.get(f'{name}_stdDev', 0)
                }
            
            # Find hotspots (high and low NDVI areas)
            hotspots = self.find_hotspots(ndvi, aoi)
            results['hotspots'] = hotspots
            
            return results
            
        except Exception as e:
            print(f"Error calculating indices: {e}")
            return None

    def find_hotspots(self, ndvi_image, aoi, threshold_pct=5):
        """Find high and low NDVI hotspots"""
        try:
            # Scale NDVI for processing
            scaled = ndvi_image.multiply(1000).toInt16()
            
            # Calculate high threshold (top 5%)
            high_threshold = scaled.reduceRegion(
                reducer=ee.Reducer.percentile([100 - threshold_pct]),
                geometry=aoi,
                scale=10,
                bestEffort=True
            ).get('NDVI').getInfo()
            
            # Calculate low threshold (bottom 5%)
            low_threshold = scaled.reduceRegion(
                reducer=ee.Reducer.percentile([threshold_pct]),
                geometry=aoi,
                scale=10,
                bestEffort=True
            ).get('NDVI').getInfo()
            
            # Find high NDVI areas
            high_mask = scaled.gt(high_threshold)
            high_points = scaled.updateMask(high_mask).reduceToVectors(
                geometry=aoi,
                geometryType='centroid',
                reducer=ee.Reducer.mean(),
                scale=10,
                maxPixels=1e8
            )
            
            # Find low NDVI areas
            low_mask = scaled.lt(low_threshold)
            low_points = scaled.updateMask(low_mask).reduceToVectors(
                geometry=aoi,
                geometryType='centroid',
                reducer=ee.Reducer.mean(),
                scale=10,
                maxPixels=1e8
            )
            
            hotspots = []
            
            # Process high NDVI points
            high_features = high_points.getInfo()['features'][:5]  # Limit to 5 points
            for feature in high_features:
                coords = feature['geometry']['coordinates']
                hotspots.append({
                    'lat': coords[1],
                    'lon': coords[0],
                    'type': 'high_ndvi',
                    'value': feature['properties']['NDVI'] / 1000.0
                })
            
            # Process low NDVI points
            low_features = low_points.getInfo()['features'][:5]  # Limit to 5 points
            for feature in low_features:
                coords = feature['geometry']['coordinates']
                hotspots.append({
                    'lat': coords[1],
                    'lon': coords[0],
                    'type': 'low_ndvi',
                    'value': feature['properties']['NDVI'] / 1000.0
                })
            
            return hotspots
            
        except Exception as e:
            print(f"Error finding hotspots: {e}")
            return []

    def get_time_series(self, geojson_polygon, start_date, end_date, index='NDVI'):
        """Get time series data for specified vegetation index"""
        try:
            aoi = ee.Geometry.Polygon(geojson_polygon['coordinates'])
            
            # Create date range
            start = ee.Date(start_date)
            end = ee.Date(end_date)
            
            # Load image collection
            collection = ee.ImageCollection("COPERNICUS/S2_SR") \
                .filterBounds(aoi) \
                .filterDate(start, end) \
                .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 20))
            
            def calculate_index(image):
                if index == 'NDVI':
                    idx = image.normalizedDifference(['B8', 'B4'])
                elif index == 'EVI':
                    idx = image.expression(
                        '2.5 * ((NIR - RED) / (NIR + 6 * RED - 7.5 * BLUE + 1))', {
                        'NIR': image.select('B8'),
                        'RED': image.select('B4'),
                        'BLUE': image.select('B2')
                    })
                else:
                    idx = image.normalizedDifference(['B8', 'B4'])  # Default to NDVI
                
                mean_value = idx.reduceRegion(
                    reducer=ee.Reducer.mean(),
                    geometry=aoi,
                    scale=10,
                    bestEffort=True
                ).get('nd')
                
                return ee.Feature(None, {
                    'date': image.date().format('YYYY-MM-dd'),
                    'value': mean_value
                })
            
            # Calculate index for each image
            time_series = collection.map(calculate_index)
            
            # Get the results
            results = time_series.getInfo()['features']
            
            # Format results
            formatted_results = []
            for feature in results:
                props = feature['properties']
                if props['value'] is not None:
                    formatted_results.append({
                        'date': props['date'],
                        'value': props['value']
                    })
            
            return sorted(formatted_results, key=lambda x: x['date'])
            
        except Exception as e:
            print(f"Error getting time series: {e}")
            return []

def main():
    """Main function to handle command line arguments"""
    if len(sys.argv) < 2:
        print("Usage: python gee-service.py <command> [args...]")
        sys.exit(1)
    
    command = sys.argv[1]
    gee_service = GEEService()
    
    if command == 'calculate_indices':
        # Parse arguments
        geojson_polygon = json.loads(sys.argv[2])
        start_date = sys.argv[3]
        end_date = sys.argv[4]
        
        results = gee_service.calculate_vegetation_indices(geojson_polygon, start_date, end_date)
        print(json.dumps(results))
        
    elif command == 'time_series':
        geojson_polygon = json.loads(sys.argv[2])
        start_date = sys.argv[3]
        end_date = sys.argv[4]
        index = sys.argv[5] if len(sys.argv) > 5 else 'NDVI'
        
        results = gee_service.get_time_series(geojson_polygon, start_date, end_date, index)
        print(json.dumps(results))
        
    else:
        print(f"Unknown command: {command}")
        sys.exit(1)

if __name__ == "__main__":
    main()