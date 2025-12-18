const express = require('express');
const router = express.Router();
const axios = require('axios');
const User = require('../models/user');
const GameDetails = require('../models/game-details');

const API_KEY = process.env.STEAM_API_KEY;

// POST /api/games/sync
router.post('/details', async (req, res) => {
  const appIds = req.body.appIds;

  if (!appIds || !Array.isArray(appIds)) {
    return res.status(400).json({ message: 'Array of App IDs required' });
  }

  try {
    const results = [];
    const idsToFetch = [];

    // heck Cache (MongoDB)
    const cachedGames = await GameDetails.find({ appId: { $in: appIds } });

    // Creating a local cached map for faster lookup
    const cacheMap = new Map(cachedGames.map(g => [g.appId, g]));

    // Determine which is missing
    for (const id of appIds) {
      if (cacheMap.has(id)) {
        results.push(cacheMap.get(id));
      } else {
        idsToFetch.push(id);
      }
    }

    // Get missing from Steam (Limit to 10 at a time to be safe, though Steam allows more
    // I just don't want to burn my key as I read about it happening.
    // Also, it was kind of buggy. Steam Store API public endpoint doesn't allow bulk fetching well, probably cause there's so muc hdata.
    // As such I need to loop. And thus, to prevent timeouts, gonna process in parallel batches.

    if (idsToFetch.length > 0) {
      const fetchPromises = idsToFetch.map(async (id) => {
        try {
          // Steam Store API - Don't actually need a key for this, but it is rate limited.
          const storeUrl = `https://store.steampowered.com/api/appdetails?appids=${id}`;
          const response = await axios.get(storeUrl);

          if (response.data && response.data[id] && response.data[id].success) {
            const data = response.data[id].data;

            // Map to our Schema
            const newGame = new GameDetails({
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
              metacritic: data.metacritic?.score
            });

            await newGame.save();
            return newGame;
          }
          return null; // Failure, or also not found
        } catch (err) {
          console.error(`Failed to fetch ${id}`, err.message);
          return null;
        }
      });

      // Wait for all fetches
      const newGames = await Promise.all(fetchPromises);

      // Filter out nulls and add to results
      newGames.forEach(g => {
        if (g) results.push(g);
      });
    }

    res.status(200).json(results);

  } catch (error) {
    console.error('Details Error:', error);
    res.status(500).json({ message: 'Error getting game details' });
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