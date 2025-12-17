const mongoose = require('mongoose');

const gameDetailsSchema = mongoose.Schema({
  appId: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  headerImage: { type: String },
  shortDescription: { type: String },

  // Dev info
  developers: [{ type: String }],
  publishers: [{ type: String }],
  releaseDate: { type: String },

  // The Filters
  isFree: { type: Boolean, default: false },
  controllerSupport: { type: String }, // "full", "none", "Partial?"

  // Categories (Single-Player, Co-op, Multiplayer)
  categories: [{
    id: Number,
    description: String
  }],

  // Genres (Action, RPG)
  genres: [{
    id: String,
    description: String
  }],

  // Reviews (From appreviews API)
  reviews: {
    summary: { type: String }, // "Very Positive"
    score: { type: Number },   // 0-10 internal score
    total: { type: Number },
    desc: { type: String }     // "95% of the 14,000 reviews..."
  },

  lastUpdated: { type: Date, default: Date.now }
});

module.exports = mongoose.model('GameDetails', gameDetailsSchema);