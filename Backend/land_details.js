const axios = require("axios");
const qs = require("qs");

const getLandDetails = async (latitude, longitude) => {
const url = "https://tngis.tn.gov.in/apps/generic_api/v2/land_details";

const headers = {
  "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
  "X-APP-NAME": "demo",
  "X-Requested-With": "XMLHttpRequest",
  "Origin": "https://tngis.tn.gov.in",
  "Referer": "https://tngis.tn.gov.in/apps/gi_viewer/"
};

const data = qs.stringify({
  latitude: "10.939403",
  longitude: "79.408867",
  up: ""
});

axios.post(url, data, { headers })
  .then((response) => {
    const geojson = response.data?.data?.geojson_geom;
    console.log("geojson_geom:", geojson);
  })
  .catch((error) => {
    console.error("Request failed:", error.response?.status, error.message);
  });
}
module.exports = { getLandDetails };