const Room = require('../models/room');

// Fetch room allocation data for a given date and time
exports.getRoomData = async (req, res) => {
    try {
        const { date, time } = req.query;

        // Log for debugging purposes
        console.log('Received date:', date);
        console.log('Received time:', time);

        // Check if date and time are provided
        if (!date || !time) {
            return res.status(400).json({ error: 'Both date and time are required' });
        }

        // Query the Room collection to find rooms with the provided date, time, and allocated: false
        const rooms = await Room.find({ date, time, allocated: false });

        // Log the rooms fetched from the database for debugging
        console.log('Rooms fetched from database:', rooms);

        // If no rooms are found, send a 404 response
        if (rooms.length === 0) {
            return res.status(404).json({ success: false, message: 'No available rooms for the selected time' });
        }

        // Map the rooms to only return the roomId
        const availableRooms = rooms.map(room => room.roomId);

        // Send the response with available room IDs
        res.status(200).json({ success: true, data: availableRooms });
    } catch (error) {
        console.error('Error fetching room data:', error);
        res.status(500).json({ error: 'Failed to fetch room data' });
    }
};

// Allocate a room function
exports.allocateRoom = async (req, res) => {
    try {
        // Destructure data from the request body
        const { roomId, date, time, purpose } = req.body;

        // Check if all required fields are provided
        if (!roomId || !date || !time || !purpose) {
            return res.status(400).json({ error: 'Room ID, date, time, and purpose are required' });
        }

        // Search for a room with the same roomId, date, and time
        let room = await Room.findOne({ roomId, date, time });

        // Check if the room is already allocated
        if (room && room.allocated) {
            return res.status(400).json({ error: 'Room is already allocated for the selected time' });
        }

        // If no room is found, create a new room
        if (!room) {
            room = new Room({
                roomId,
                date,
                time,
                purpose,
                allocated: true // Mark as allocated
            });
        } else {
            // If room exists, update allocation status and purpose
            room.allocated = true;
            room.purpose = purpose;
        }

        // Save the room to the database
        await room.save();

        // Send success response
        res.status(200).json({ message: 'Room allocated successfully' });
    } catch (error) {
        console.error('Error allocating room:', error);
        res.status(500).json({ error: 'Failed to allocate room' });
    }
};
