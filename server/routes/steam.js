const express = require('express');
const router = express.Router();
const axios = require('axios');
const User = require('../models/user');

const STEAM_API_BASE = 'http://api.steampowered.com';
const API_KEY = process.env.STEAM_API_KEY;

// Log to confirm the file is loaded
console.log('Steam Route Loaded. API Key exists:', !!API_KEY);

router.post('/auth', async (req, res) => {
  console.log('Received Auth Request:', req.body); //

  const userInput = req.body.input;

  if (!userInput) {
    return res.status(400).json({ message: 'Input required' });
  }

  try {
    let steamId = userInput;

    // Resolve Gamer Tag URL if input is NOT a 17-digit number
    if (!/^\d{17}$/.test(userInput)) {
      const resolveUrl = `${STEAM_API_BASE}/ISteamUser/ResolveVanityURL/v0001/?key=${API_KEY}&vanityurl=${userInput}`;
      const resolveRes = await axios.get(resolveUrl);

      if (resolveRes.data.response.success === 1) {
        steamId = resolveRes.data.response.steamid;
      } else {
        return res.status(404).json({ message: 'User not found' });
      }
    }

    // 2. Get Player Summary
    const summaryUrl = `${STEAM_API_BASE}/ISteamUser/GetPlayerSummaries/v0002/?key=${API_KEY}&steamids=${steamId}`;
    const summaryRes = await axios.get(summaryUrl);
    const players = summaryRes.data.response.players;

    if (!players || players.length === 0) {
      return res.status(404).json({ message: 'Steam ID not found' });
    }

    const player = players[0];

    // Upsert User
    let user = await User.findOne({ steamId: steamId });

    if (!user) {
      user = new User({
        steamId: steamId,
        username: player.personaname,
        avatarUrl: player.avatarfull,
        profileUrl: player.profileurl,
        lastSync: new Date(0),
        games: [],
        wishlist: []
      });
    } else {
      user.username = player.personaname;
      user.avatarUrl = player.avatarfull;
    }

    await user.save();

    res.status(200).json({
      message: 'Authentication successful',
      user: {
        steamId: user.steamId,
        username: user.username,
        avatarUrl: user.avatarUrl,
        lastSync: user.lastSync
      }
    });

  } catch (error) {
    console.error('Steam Auth Error:', error.message);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

module.exports = router;