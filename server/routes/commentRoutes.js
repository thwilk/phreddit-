const express = require('express');
const router = express.Router();
const Comment = require('../models/Comment');

// Get all comments for a specific post
router.get('/', async (req, res) => {
  try {
    const comments = await Comment.find({ postID: req.query.postID }) // Use postID to fetch comments
      .populate('commentIDs'); // Populate nested comments
    res.status(200).json(comments);
  } catch (error) {
    console.error('Error fetching comments:', error);
    res.status(500).json({ message: 'Failed to fetch comments', error: error.message });
  }
});

// Create a new comment
router.post('/', async (req, res) => {
  try {
    const { content, commentedBy, postID, parentCommentID } = req.body;

    // Ensure required fields are present
    if (!content || !commentedBy || !postID) {
      return res.status(400).json({ message: 'Content, username, and postID are required.' });
    }

    const newComment = new Comment({
      content,
      commentedBy,
      postID,
      parentCommentID: parentCommentID || null, // Set parentCommentID if exists
    });

    await newComment.save();

    // If it's a reply, add this comment ID to the parent comment's commentIDs array
    if (parentCommentID) {
      await Comment.findByIdAndUpdate(parentCommentID, {
        $push: { commentIDs: newComment._id },
      });
    }

    res.status(201).json(newComment);
  } catch (error) {
    console.error('Error creating comment:', error);
    res.status(500).json({ message: 'Failed to create comment', error: error.message });
  }
});

// Get a single comment by ID
router.get('/:id', async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }
    res.status(200).json(comment);
  } catch (error) {
    console.error('Error fetching comment:', error);
    res.status(500).json({ message: 'Failed to fetch comment', error: error.message });
  }
});

module.exports = router;
