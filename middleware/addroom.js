const Room = require('../models/room'); // Import the Room model

// Middleware to handle room creation (Adding new room)
exports.addRoom = async (req, res) => {
    try {
        const { roomId, purpose } = req.body;

        // Check if the room already exists for the same time
        const existingRoom = await Room.findOne({ roomId });
        if (existingRoom) {
            return res.status(400).json({ success: false, error: 'Room already exists' });
        }

        // Create a new room document with default values for date and time
        const room = new Room({
            roomId,
            purpose,
            // No need to pass date and time; they will use their default values
        });

        // Save the room to the database
        await room.save();

        res.status(200).json({ success: true, message: 'Room added successfully' });
    } catch (error) {
        console.error('Error adding room:', error);
        res.status(500).json({ success: false, error: 'Failed to add room' });
    }
};
