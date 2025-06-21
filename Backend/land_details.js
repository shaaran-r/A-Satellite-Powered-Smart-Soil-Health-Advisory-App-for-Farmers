const axios = require("axios");
const qs = require("qs");
const db = require("./firebase"); // should export admin.database()

const getLandDetails = async (latitude, longitude) => {
  const url = "https://tngis.tn.gov.in/apps/generic_api/v2/land_details";

  const headers = {
    "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
    "X-APP-NAME": "demo",
    "X-Requested-With": "XMLHttpRequest",
    "Origin": "https://tngis.tn.gov.in",
    "Referer": "https://tngis.tn.gov.in/apps/gi_viewer/",
    "User-Agent": "Mozilla/5.0"
  };

  const data = qs.stringify({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    up: ""
  });

  try {
    const response = await axios.post(url, data, { headers });
    const landData = response.data?.data;

    if (!landData) {
      console.error("No land data found in response.");
      return null;
    }

    console.log("geojson_geom:", landData.geojson_geom);

    const safeLat = latitude.toString().replace(/\./g, '_');
    const safeLng = longitude.toString().replace(/\./g, '_');
    const path = `land_details/${safeLat}_${safeLng}`;
    await db.ref(path).set(landData);

    return landData;
  } catch (error) {
    console.error("Request failed:", error?.response?.status, error.message);
    return null;
  }
};

module.exports = { getLandDetails };
