const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomId: { type: String, required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  purpose: { type: String, required: false },
  allocated: { type: Boolean, default: false },
});

module.exports = mongoose.model('Room', roomSchema);
