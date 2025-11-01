const mongoose = require('mongoose');

const ClubSchema = new mongoose.Schema({
  clubName: { type: String, required: true },
  description: { type: String, required: true },
  presidentName: { type: String, required: true },
  presidentContact: { type: String, required: true, match: /^[0-9]{10}$/ },
  facultyCoordinator: { type: String, required: true },
  facultyContact: { type: String, required: true, match: /^[0-9]{10}$/ },
  email: { type: String, required: true, unique: true },
  members: { type: String, required: true },
  registrationType: { type: String, required: true },
  activities: { type: String, required: true  },
});

module.exports = mongoose.model('Club', ClubSchema);
