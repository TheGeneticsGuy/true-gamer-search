const mongoose = require('mongoose');

const userGameSchema = mongoose.Schema({
  appId: { type: Number, required: true },
  name: { type: String }, // Kept for quick access
  img_icon_url: { type: String },
  playtime_forever: { type: Number }, // Minutes

  // Custom User Data
  status: { type: String, default: 'Backlog' }, // Backlog, Playing, Completed, Not Interested
  userTags: [{ type: String }]
});

const wishlistSchema = mongoose.Schema({
  appId: { type: Number, required: true },
  name: { type: String },
  img_icon_url: { type: String },
  priority: { type: Number, default: 0 }, // Steam Wishlist Priority
  dateAdded: { type: Date, default: Date.now }
});

const userSchema = mongoose.Schema({
  steamId: { type: String, required: true, unique: true },
  username: { type: String },
  avatarUrl: { type: String },
  profileUrl: { type: String },
  lastSync: { type: Date, default: Date.now },
  games: [userGameSchema],
  wishlist: [wishlistSchema]
});

module.exports = mongoose.model('User', userSchema);