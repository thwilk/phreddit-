const express = require('express');
const router = express.Router();
const Post = require('../models/Post');

// Get all posts or posts filtered by community
router.get('/', async (req, res) => {
  try {
    const { community } = req.query; // Retrieve the 'community' query parameter

    // If a community is provided, filter by the community ObjectId
    const filter = community ? { community } : {}; // Use ObjectId filtering for community

    const posts = await Post.find(filter) // Apply the filter
      .populate('linkFlairID') // Populate linkFlair reference
      .populate('commentIDs')   // Populate comment references
      .populate('community');   // Populate community reference (optional)

    res.status(200).json(posts);
  } catch (error) {
    console.error('Error fetching posts:', error);
    res.status(500).json({ message: 'Failed to fetch posts', error: error.message });
  }
});

// Search posts
router.get('/search', async (req, res) => {
  try {
    const term = req.query.term;

    if (!term || term.trim() === '') {
      return res.status(400).json({ message: 'Search term is required.' });
    }

    // Escape special regex characters
    const escapedTerm = escapeRegex(term);
    const regex = new RegExp(escapedTerm, 'i'); // 'i' makes it case-insensitive

    const posts = await Post.find({
      $or: [
        { title: regex },
        { content: regex }
      ]
    })
      .populate('linkFlairID') // Populate linkFlair reference
      .populate('commentIDs')   // Populate comment references
      .populate('community');   // Populate community reference (optional)

    res.status(200).json(posts);
  } catch (error) {
    console.error('Error searching posts:', error);
    res.status(500).json({ message: 'Failed to search posts', error: error.message });
  }
});


// Create a new post
router.post('/', async (req, res) => {
  try {
    // Ensure all required fields are provided
    const { title, content, postedBy, community, linkFlairID } = req.body;
    if (!title || !content || !postedBy || !community) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const newPost = new Post({
      postID: `post_${Date.now()}`, // Generate postID based on current time or other logic
      title,
      content,
      postedBy,
      community, // The community should be passed as an ObjectId
      linkFlairID: linkFlairID || null, // Allow for empty linkFlairID
      commentIDs: [],
      views: 0,
    });

    await newPost.save();
    res.status(201).json(newPost);
  } catch (error) {
    console.error('Error creating post:', error);
    res.status(500).json({ message: 'Failed to create post', error: error.message });
  }
});


// Get a single post by ID
router.get('/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('linkFlairID')
      .populate('commentIDs')
      .populate('community'); // Populate the community reference for the post

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    res.status(200).json(post);
  } catch (error) {
    console.error('Error fetching post:', error);
    res.status(500).json({ message: 'Failed to fetch post', error: error.message });
  }
});

// Increment view count for a post
router.put('/:id/view', async (req, res) => {
  try {
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    );
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    res.status(200).json(post);
  } catch (error) {
    console.error('Error incrementing views:', error);
    res.status(500).json({ message: 'Failed to update post views', error: error.message });
  }
});

module.exports = router;
