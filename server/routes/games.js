const express = require('express');
const router = express.Router();
const axios = require('axios');
const User = require('../models/user');
// const GameDetails = require('../models/game-details'); // TODO

const API_KEY = process.env.STEAM_API_KEY;

// POST /api/games/sync
router.post('/sync', async (req, res) => {
  const steamId = req.body.steamId;

  if (!steamId) return res.status(400).json({ message: 'Steam ID required' });

  try {
    // include_appinfo = true gives us the Name and Icon
    // include_played_free_games = true includes F2P games, if they are in the library, include them. For some reason they weren't showing so I had to find this call
    const url = `http://api.steampowered.com/IPlayerService/GetOwnedGames/v0001/?key=${API_KEY}&steamid=${steamId}&format=json&include_appinfo=true&include_played_free_games=true`;

    const libResponse = await axios.get(libUrl);
    const steamGames = response.data.response.games || [];

    // Wishlist logic
    const wishUrl = `https://store.steampowered.com/wishlist/profiles/${steamId}/wishlistdata/`;
    const wishResponse = await axios.get(wishUrl);
    const wishData = wishResponse.data;

    // Find User
    const user = await User.findOne({ steamId: steamId });
    if (!user) return res.status(404).json({ message: 'User not found' });


    const existingMap = new Map(user.games.map(g => [g.appId, g]));
    const updatedGamesList = [];

    for (const sGame of steamGames) {
      if (existingMap.has(sGame.appid)) {
        // Update existing (Playtime might have changed)

        const existing = existingMap.get(sGame.appid);
        existing.playtime_forever = sGame.playtime_forever;
        // Keep existing status/tags

        updatedGamesList.push(existing);
      } else {

        // Add new game
        updatedGamesList.push({
          appId: sGame.appid,
          name: sGame.name,
          img_icon_url: sGame.img_icon_url,
          playtime_forever: sGame.playtime_forever,
          status: 'Backlog'
        });
      }
    }

    const updatedWishlist = [];
    if (wishData && typeof wishData === 'object') {
      for (const [appId, data] of Object.entries(wishData)) {
        // Found an edge case where I bought a game from wishlist but steam hadn't cleared it yet. So I do here.
        if (!updatedLibrary.some(g => g.appId === Number(appId))) {
           updatedWishlist.push({
             appId: Number(appId),
             name: data.name,
             img_icon_url: data.capsule, // Steam give a "capsule" not an image
             priority: data.priority,
             dateAdded: new Date(data.added * 1000)
           });
        }
      }
    }

    user.games = updatedGamesList;
    user.wishlist = updatedWishlist;
    user.lastSync = new Date();
    await user.save();

    res.status(200).json({
        message: 'Synced successfully',
        libraryCount: user.games.length,
        wishlistCount: user.wishlist.length,
        games: user.games,
        wishlist: user.wishlist
    });

  } catch (error) {
    console.error('Sync Error:', error.message);
    res.status(500).json({ message: 'Failed to sync with Steam' });
  }
});

// GET /api/games/library/:steamId
// Returns the user's games from MongoDB
router.get('/library/:steamId', async (req, res) => {
  try {
    const user = await User.findOne({ steamId: req.params.steamId });
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.status(200).json({ games: user.games });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching library' });
  }
});

module.exports = router;