const express = require('express');
const router = express.Router();
const axios = require('axios');
const User = require('../models/user');

// Steam API Base URL
const STEAM_API_BASE = 'http://api.steampowered.com';
const API_KEY = process.env.STEAM_API_KEY;

// POST /api/steam/auth
router.post('/auth', async (req, res) => {
  const userInput = req.body.input;

  if (!userInput) {
    return res.status(400).json({ message: 'Input required' });
  }

  try {
    let steamId = userInput;

    // Regex checks for 17 digits (standard Steam64 ID)
    if (!/^\d{17}$/.test(userInput)) {
      const resolveUrl = `${STEAM_API_BASE}/ISteamUser/ResolveVanityURL/v0001/?key=${API_KEY}&vanityurl=${userInput}`;
      const resolveRes = await axios.get(resolveUrl);

      if (resolveRes.data.response.success === 1) {
        steamId = resolveRes.data.response.steamid;
      } else {
        return res.status(404).json({ message: 'User not found' });
      }
    }

    // Get Player Summary (Avatar, Real Name)
    const summaryUrl = `${STEAM_API_BASE}/ISteamUser/GetPlayerSummaries/v0002/?key=${API_KEY}&steamids=${steamId}`;
    const summaryRes = await axios.get(summaryUrl);
    const players = summaryRes.data.response.players;

    if (!players || players.length === 0) {
      return res.status(404).json({ message: 'Steam ID not found' });
    }

    const player = players[0];

    // 3. Upsert User to MongoDB (Update if exists, Create if new)
    // We only update the basic info here. Games sync happens later.
    let user = await User.findOne({ steamId: steamId });

    if (!user) {
      user = new User({
        steamId: steamId,
        username: player.personaname,
        avatarUrl: player.avatarfull,
        profileUrl: player.profileurl,
        games: [],
        wishlist: []
      });
    } else {
      // Update existing user profile info
      user.username = player.personaname;
      user.avatarUrl = player.avatarfull;
    }

    await user.save();

    res.status(200).json({
      message: 'Authentication successful',
      user: {
        steamId: user.steamId,
        username: user.username,
        avatarUrl: user.avatarUrl
      }
    });

  } catch (error) {
    console.error('Steam Auth Error:', error.message);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

module.exports = router;