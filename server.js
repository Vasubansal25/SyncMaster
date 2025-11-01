const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const dotenv = require('dotenv');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const connectDB = require('./db'); // Database connection function
const AdminIds = require('./models/AdminIds'); // Import AdminIds model for user data
const loginCheckMiddleware = require('./middleware/loginMiddleware'); // Import the login middleware
const { saveRegistration } = require('./middleware/registrationMiddleware'); // Middleware for saving registration
const Club = require('./models/Club'); // Assuming the model is located here
const adminRoutes = require('./routes/adminRoutes');
const { getRoomData, allocateRoom } = require('./middleware/scheduleMiddleware'); // Correct import for room functions
const { addRoom } = require('./middleware/addroom'); // Middleware for adding room


dotenv.config();

// Create an Express application
const app = express();

// Set the port for the server
const PORT = process.env.PORT || 3000;

// Middleware for parsing JSON
app.use(bodyParser.json());

// Use CORS to allow requests from different domains
app.use(cors());

// Connect to MongoDB
connectDB().then(() => {
  console.log('Connected to MongoDB');
}).catch(err => {
  console.error('Error connecting to MongoDB:', err);
  process.exit(1); // Exit if unable to connect to the database
});

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// Route to serve the main HTML file (index.html)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Route to serve AdminAdd.html when visiting '/admin'
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'AdminAdd.html'));
});

app.get('/rooms', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'createroom.html'));
});

app.post('/api/rooms/add', addRoom);

// API route to handle workspace status
app.get('/api/workspace', (req, res) => {
  res.send("The work is in process");
});

// Admin Routes
app.use('/admin', adminRoutes);

// Route to fetch clubs from the database
app.get('/api/clubs', async (req, res) => {
  try {
    const clubs = await Club.find(); // Fetch all clubs
    res.json({ success: true, data: clubs });
  } catch (err) {
    console.error('Error fetching clubs:', err);
    res.status(500).send({ success: false, message: 'Server error' });
  }
});

// API route to handle club registration submissions
app.post('/api/submitClub', async (req, res) => {
  try {
    // Pass req and res to saveRegistration
    await saveRegistration(req, res);
  } catch (err) {
    console.error('Error during club registration:', err);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// Middleware for room allocation - Fetch room data
app.get('/api/rooms', getRoomData);

// Middleware for room allocation - Allocate a room
app.post('/api/rooms/allocate', allocateRoom); // Correct use of allocateRoom

// Login API route using the login middleware
app.post('/api/login', loginCheckMiddleware, (req, res) => {
  const { username, role, branch, club } = req.body;

  // Send successful response if login is successful
  res.status(200).json({
    success: true,
    message: 'Login successful',
    user: req.user, // Send the user object attached by the middleware
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).send('Something went wrong!');
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
