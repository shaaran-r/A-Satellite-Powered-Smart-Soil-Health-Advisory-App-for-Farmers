const fs = require("fs");
const { exec } = require("child_process");

const db = require("./firebase");


const ref = db.ref("land_details");

ref.once("value", (snapshot) => {
const data = snapshot.val();
const output = [];

for (const [key, value] of Object.entries(data)) {
try {
const centroid = value.centroid;
const geojson = JSON.parse(value.geojson_geom);
const coordinates = geojson.coordinates;
output.push({ key, centroid, geojson, coordinates });
} catch (err) {
console.error(`❌ Error parsing geojson for ${key}: ${err.message}`);
}
}

// Save to file
fs.writeFileSync("geo_boundaries.json", JSON.stringify(output, null, 2));
console.log("✅ GeoJSON saved as geo_boundaries.json");

// Now trigger the Python script
exec("python3 gee.py", (error, stdout, stderr) => {
if (error) {
console.error(`❌ Python Error: ${error.message}`);
return;
}
if (stderr) {
console.error(`⚠️ Python stderr: ${stderr}`);
}
console.log("🐍 Python Output:\n" + stdout);
});
});