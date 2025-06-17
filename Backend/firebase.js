// firebaseHandler.js
const admin = require('firebase-admin');
const path = require('path');

// Path to your service account JSON file
const serviceAccount = require(path.join(__dirname, 'firebase.json'));

// Initialize the Firebase Admin SDK
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: 'https://annam-4e4d3-default-rtdb.asia-southeast1.firebasedatabase.app/' // Replace with your actual URL
});

// Get a reference to the Realtime Database
const db = admin.database();

// Export the database reference
module.exports = db;
