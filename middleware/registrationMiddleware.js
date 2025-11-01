const Club = require('../models/Club'); // Assuming you have a Club model defined

// Middleware function to save club registration data
const saveRegistration = async (req, res) => {
    try {
        const { clubName, description, presidentName, presidentContact, facultyCoordinator, facultyContact, email, members, registrationType, activities } = req.body;

        // Save data to MongoDB using the Club model
        const newClub = new Club({
            clubName,
            description,
            presidentName,
            presidentContact,
            facultyCoordinator,
            facultyContact,
            email,
            members,
            registrationType,
            activities,
        });

        await newClub.save(); // Save the document

        // Send a success response
        res.status(201).json({ message: 'Club registration submitted successfully.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error saving registration data.' });
    }
};
console.log('registrationMiddleware loaded');

module.exports = { saveRegistration };
