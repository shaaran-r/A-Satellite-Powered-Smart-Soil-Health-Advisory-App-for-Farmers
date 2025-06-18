const express = require('express');
const cors = require('cors');
const signupHandler = require('./signup');
const app = express();
const port = 3000;
const getLandDetails = require('./land_details');


app.use(express.json());
app.use(cors());

app.get('/', (req, res) => {
  res.send('Hello World');
});

app.post('/signup', signupHandler);

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});