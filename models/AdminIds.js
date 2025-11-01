const mongoose = require('mongoose');

const adminIdsSchema = new mongoose.Schema({
  role: { type: String, required: true }, // HOD, Dean, President, etc.
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  branch: { type: String, required: false }, // Only for HOD
  club: { type: String, required: false }, // Only for Club President
});

const AdminIds = mongoose.model('AdminIds', adminIdsSchema);
module.exports = AdminIds;
