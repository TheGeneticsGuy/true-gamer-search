const gameDetailsSchema = mongoose.Schema({
  appId: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String },
  headerImage: { type: String },

  // Developer/Publisher
  developers: [{ type: String }],
  publishers: [{ type: String }],

  // Release Date
  releaseDate: { type: String }, // "20 Aug, 2024"

  // Reviews - this mirrors the games' store page
  reviews: {
    summary: { type: String }, // "Very Positive", "Mixed"
    total: { type: Number },   // 14500
    score: { type: Number },   // 0-10 (Steam's internal score)
    desc: { type: String }     // "95% of the 14,500 user reviews"
  },

  // Tags
  categories: [{ id: Number, description: String }], // Like controller support
  genres: [{ id: String, description: String }],
  tags: [{ type: String }], // User defined tags from Steam ("Soulslike")

  // Last Updated - I think knowing if it is still active development is interesting.
  lastUpdated: { type: Date, default: Date.now }
});