const db = require('./firebase');

const signupHandler = async (req, res) => {
  const { email, username, contactNumber, password } = req.body;
  console.log(email, username, contactNumber, password);
  if (!email || !username || !contactNumber || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  const sanitizedEmail = email.replace(/\./g, ','); // Sanitize email for Firebase key

  try {
    // Check if user already exists based on sanitized email as key
    const snapshot = await db.ref('Users/' + sanitizedEmail).once('value');
    if (snapshot.exists()) {
        console.log('User with this email already exists');
      return res.status(409).json({ message: 'User with this email already exists' });
    }

    // Store new user in Firebase using sanitized email as key
    await db.ref('Users/' + sanitizedEmail).set({ email, username, contactNumber, password });
    res.status(201).json({ message: 'User registered successfully in Firebase' });
  } catch (error) {
    console.error('Error registering user:', error);
    res.status(500).json({ message: 'Failed to register user', error: error.message });
  }
};

module.exports = signupHandler;
