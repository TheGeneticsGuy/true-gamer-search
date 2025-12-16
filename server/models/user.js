const mongoose = require('mongoose');

const gameSchema = mongoose.Schema({
  appId: { type: Number, required: true },
  name: { type: String, required: true },
  img_icon_url: { type: String },
  playtime_forever: { type: Number }, // In minutes
  rtime_last_played: { type: Number },
  // Custom Fields (The "Value Add")
  status: { type: String, default: 'Backlog' }, // Backlog, Playing, Completed, Dropped
  userTags: [{ type: String }] // "Must Play", "Co-op",
});

const userSchema = mongoose.Schema({
  steamId: { type: String, required: true, unique: true }, // Steam has a 64-bit ID
  username: { type: String },
  avatarUrl: { type: String }, // Showing the face in the header
  profileUrl: { type: String },
  lastSync: { type: Date, default: Date.now },
  games: [gameSchema],
  wishlist: [gameSchema] // Using same schema for wishlist
});

module.exports = mongoose.model('User', userSchema);