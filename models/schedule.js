const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
    roomId: { type: String, required: true, unique: true },
    allocated: { type: Boolean, default: false },
    purpose: { type: String, default: '' },
    date: { type: String, required: true }, // Format: YYYY-MM-DD
    time: { type: String, required: true }, // Format: HH:mm
});

module.exports = mongoose.model('Room', roomSchema);
