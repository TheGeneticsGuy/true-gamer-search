const express = require('express');
const router = express.Router();
const axios = require('axios');
const User = require('../models/user');
const GameDetails = require('../models/game-details');

const API_KEY = process.env.STEAM_API_KEY;
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// POST /api/games/sync
router.post('/sync', async (req, res) => {
  const steamId = req.body.steamId;

  if (!steamId) {
    return res.status(400).json({ message: 'Steam ID required' });
  }

  try {
    // Get game library
    const libUrl = `http://api.steampowered.com/IPlayerService/GetOwnedGames/v0001/?key=${API_KEY}&steamid=${steamId}&format=json&include_appinfo=true&include_played_free_games=true`;

    const libResponse = await axios.get(libUrl);
    const steamGames = libResponse.data.response.games || [];

    // Fetch Wishlist
    const wishUrl = `https://store.steampowered.com/wishlist/profiles/${steamId}/wishlistdata/`;
    const wishResponse = await axios.get(wishUrl);
    const wishData = wishResponse.data;

    // Find User
    const user = await User.findOne({ steamId: steamId });
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Process the Library
    const existingMap = new Map(user.games.map(g => [g.appId, g]));
    const updatedGamesList = [];

    for (const sGame of steamGames) {
      if (existingMap.has(sGame.appid)) {
        const existing = existingMap.get(sGame.appid);
        existing.playtime_forever = sGame.playtime_forever;
        updatedGamesList.push(existing);
      } else {
        updatedGamesList.push({
          appId: sGame.appid,
          name: sGame.name,
          img_icon_url: sGame.img_icon_url,
          playtime_forever: sGame.playtime_forever,
          status: 'Backlog'
        });
      }
    }

    // Process Wishlist
    const updatedWishlist = [];
    if (wishData && typeof wishData === 'object') {
      for (const [appId, data] of Object.entries(wishData)) {

        if (!updatedGamesList.some(g => g.appId === Number(appId))) {
           updatedWishlist.push({
             appId: Number(appId),
             name: data.name,
             img_icon_url: data.capsule,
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

// POST /api/games/details
router.post('/details', async (req, res) => {
  const appIds = req.body.appIds;
  if (!appIds || !Array.isArray(appIds)) {
    return res.status(400).json({ message: 'Array of App IDs required' });
  }

  try {
    const results = [];
    const idsToFetch = [];

    // Check Cache
    const cachedGames = await GameDetails.find({ appId: { $in: appIds } });
    const cacheMap = new Map(cachedGames.map(g => [g.appId, g]));

    for (const id of appIds) {
      if (cacheMap.has(id)) {
        results.push(cacheMap.get(id));
      } else {
        idsToFetch.push(id);
      }
    }

    // 2. Fetch missing from Steam (SEQUENTIAL LOOP to prevent - Steam limits requests)
    if (idsToFetch.length > 0) {
      for (const id of idsToFetch) {
        try {
          // Add a small delay (200ms) between requests to avoid steam blocking
          await sleep(200);

          const storeUrl = `https://store.steampowered.com/api/appdetails?appids=${id}`;
          const response = await axios.get(storeUrl);

          if (response.data && response.data[id] && response.data[id].success) {
            const data = response.data[id].data;

            // I was getting MongoDB E11000 Duplicate Key errors
            // So, findOneAndUpdate ensures no duplicates and only creates if missing
            const gameData = {
              appId: data.steam_appid,
              name: data.name,
              shortDescription: data.short_description,
              headerImage: data.header_image,
              backgroundImage: data.background,
              developers: data.developers,
              publishers: data.publishers,
              releaseDate: data.release_date?.date,
              isFree: data.is_free,
              controllerSupport: data.controller_support,
              categories: data.categories,
              genres: data.genres,
              metacritic: data.metacritic?.score,
              lastUpdated: new Date()
            };

            const savedGame = await GameDetails.findOneAndUpdate(
              { appId: data.steam_appid }, // Search by ID
              gameData,                    // Update with this data
              { upsert: true, new: true }  // Create if missing
            );

            results.push(savedGame);
          }
        } catch (err) {
          // If 429 happens, Gonna skip this game and continue
          // 429 happens if steam says you are making too many requests too fast.
          console.warn(`Skipped ${id}: ${err.message}`);
        }
      }
    }

    res.status(200).json(results);

  } catch (error) {
    console.error('Details Error:', error);
    res.status(500).json({ message: 'Error fetching game details' });
  }
});

router.get('/library/:steamId', async (req, res) => {
  try {
    // Fetching the wishlist also
    const user = await User.findOne({ steamId: req.params.steamId });

    if (!user) {
        return res.status(404).json({ message: 'User not found' });
    }

    // Return both lists
    res.status(200).json({
      games: user.games,
      wishlist: user.wishlist
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching game library' });
  }
});

module.exports = router;