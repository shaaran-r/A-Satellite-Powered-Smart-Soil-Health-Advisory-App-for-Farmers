const { getLandDetails } = require('./land_details');

getLandDetails(10.825682, 78.744557)
  .then(data => {
    if (data) {
      console.log("Saved to Firebase:", data.village_name);
    } else {
      console.log("Failed to fetch/store land data.");
    }
  });
