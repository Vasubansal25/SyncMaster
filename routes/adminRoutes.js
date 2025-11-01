const express = require('express');
const bcrypt = require('bcryptjs'); // Import bcrypt for password hashing
const router = express.Router();
const User = require('../models/AdminIds');

// Create User ID (with password hashing)
router.post('/create', async (req, res) => {
  try {
    const { role, username, password, branch, club } = req.body;

    // Validate the inputs (e.g., ensure all fields are provided)
    if (!role || !username || !password) {
      return res.status(400).json({ message: 'Role, username, and password are required' });
    }

    // Hash the password before saving
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      role,
      username,
      password: hashedPassword, // Save hashed password
      branch: role === 'hod' ? branch : undefined,
      club: role === 'president' ? club : undefined,
    });

    await newUser.save();
    res.status(201).json({ message: 'User created successfully', user: newUser });
  } catch (err) {
    res.status(400).json({ message: 'Error creating user', error: err.message });
  }
});

// Delete User ID
router.delete('/delete', async (req, res) => {
  try {
    const { username } = req.body;

    if (!username) {
      return res.status(400).json({ message: 'Username is required to delete the user' });
    }

    const user = await User.findOneAndDelete({ username });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(400).json({ message: 'Error deleting user', error: err.message });
  }
});

// Update User ID (Password) (with password hashing)
router.put('/update', async (req, res) => {
  try {
    const { username, newPassword } = req.body;

    // Validate input
    if (!username || !newPassword) {
      return res.status(400).json({ message: 'Username and new password are required' });
    }

    // Hash the new password before updating
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const updatedUser = await User.findOneAndUpdate(
      { username },
      { password: hashedPassword }, // Save hashed new password
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({ message: 'User updated successfully', user: updatedUser });
  } catch (err) {
    res.status(400).json({ message: 'Error updating user', error: err.message });
  }
});

module.exports = router;
