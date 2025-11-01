const bcrypt = require('bcryptjs');
const AdminIds = require('../models/AdminIds'); // Use AdminIds model
const Club = require('../models/Club'); // Import the Club model

// Middleware to handle login check
const loginCheckMiddleware = async (req, res, next) => {
  const { username, password, role, branch, club } = req.body;

  // Log the incoming request data for debugging
  console.log('Login attempt:', { username, password, role, branch, club });

  // Check if all required fields are provided
  if (!username || !password || !role) {
    return res.status(400).json({ success: false, message: 'Please provide all required fields' });
  }

  try {
    // Normalize the role to match the database format (example: "president" instead of "Club President")
    const normalizedRole = role.trim().toLowerCase() === 'club president' ? 'president' : role.trim().toLowerCase();

    // Trim input values and perform case-insensitive search
    const user = await AdminIds.findOne({
      username: username.trim().toLowerCase(),
      role: normalizedRole,
    });

    console.log('User found in DB:', user);

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid username or role' });
    }

    // Check if the password matches
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid password' });
    }

    // Additional validation for role-specific fields (branch for HOD, club for Club President)
    if (normalizedRole === 'hod' && !branch) {
      return res.status(400).json({ success: false, message: 'Branch is required for HOD' });
    }
    if (normalizedRole === 'president' && !club) {
      return res.status(400).json({ success: false, message: 'Club is required for Club President' });
    }

    // Ensure the branch is correct for HOD role
    if (normalizedRole === 'hod' && branch !== user.branch) {
      return res.status(400).json({ success: false, message: 'Invalid branch for HOD' });
    }

    // Ensure the club is correct for Club President role by checking the Club model
    if (normalizedRole === 'president') {
      const normalizedClub = club.trim().toLowerCase();  // Normalize input club name
      console.log('Normalized club from request:', normalizedClub); // Debugging line

      // Fetch all clubs to inspect their names
      const clubs = await Club.find();
      console.log('Clubs in DB:', clubs);  // Debugging line

      // Update query to match the correct field `clubName`
      const clubData = await Club.findOne({ clubName: { $regex: new RegExp('^' + normalizedClub + '$', 'i') } });

      if (!clubData) {
        console.log(`No club found with name: ${normalizedClub}`); // Debugging line
        return res.status(400).json({ success: false, message: 'Invalid club for Club President' });
      }

      // Normalize both club values for case-insensitive comparison
      const normalizedUserClub = user.club.trim().toLowerCase();  // Normalize user club name
      console.log('User club from DB:', normalizedUserClub); // Debugging line

      if (normalizedClub !== normalizedUserClub) {
        console.log(`Comparison - User club: ${normalizedUserClub}, Club in request: ${normalizedClub}`); // Debugging line
        return res.status(400).json({ success: false, message: 'User is not assigned to this club' });
      }
    }

    // Attach the user to the request object for the next route
    req.user = user;

    // Call next middleware or route handler
    next();
  } catch (err) {
    console.error("Error during login:", err);  // Log detailed error for debugging
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = loginCheckMiddleware;
