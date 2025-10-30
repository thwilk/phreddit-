const express = require('express');
const router = express.Router();
const LinkFlair = require('../models/LinkFlairs');

// Get all link flairs
// router.get('/', async (req, res) => {
//   try {
//     const linkFlairs = await LinkFlair.find();
//     res.status(200).json(linkFlairs);
//   } catch (error) {
//     console.error('Error fetching link flairs:', error);
//     res.status(500).json({ message: 'Failed to fetch link flairs', error: error.message });
//   }
// });

// Create a new link flair
router.post('/', async (req, res) => {
    try {
      const { linkFlairID, content } = req.body;
  
      if (!content || !linkFlairID) {
        return res.status(400).json({ message: 'Content and linkFlairID are required.' });
      }
  
      const newLinkFlair = new LinkFlair({ linkFlairID, content });    await newLinkFlair.save();
    res.status(201).json(newLinkFlair);
  } catch (error) {
    console.error('Error creating link flair:', error);
    res.status(500).json({ message: 'Failed to create link flair', error: error.message });
  }
});

module.exports = router;
