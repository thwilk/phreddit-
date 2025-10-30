// Community Route
const express = require('express');
const router = express.Router();
const Community = require('../models/Community');

// Get all communities
router.get('/', async (req, res) => {
  try {
    const communities = await Community.find();
    res.status(200).json(communities);
  } catch (error) {
    console.error('Error fetching communities:', error);
    res.status(500).json({ message: 'Failed to fetch communities', error: error.message });
  }
});

// Create a new community
router.post('/', async (req, res) => {
  try {
    const { communityID, name, description, members } = req.body;
    const newCommunity = new Community({
      communityID: communityID || `community_${Date.now()}`, // Generate if not provided
      name,
      description,
      members,
      memberCount: members.length,  // Set member count dynamically
    });

    await newCommunity.save();
    res.status(201).json(newCommunity);
  } catch (error) {
    console.error('Error creating community:', error);
    res.status(500).json({ message: 'Failed to create community', error: error.message });
  }
});

// Get a community by ID
router.get('/:id', async (req, res) => {
  try {
    const community = await Community.findById(req.params.id);
    if (!community) {
      return res.status(404).json({ message: 'Community not found' });
    }
    res.status(200).json(community);
  } catch (error) {
    console.error('Error fetching community:', error);
    res.status(500).json({ message: 'Failed to fetch community', error: error.message });
  }
});

module.exports = router;
