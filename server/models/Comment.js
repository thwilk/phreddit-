const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  commentID: { 
    type: String, 
    required: true, 
    unique: true, 
    default: () => `comment_${Date.now()}` 
  },
  content: { 
    type: String, 
    required: true, 
    maxlength: 500 
  },
  commentIDs: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Comment' 
  }],
  commentedBy: { 
    type: String, 
    required: true 
  },
  commentedDate: { 
    type: Date, 
    default: Date.now 
  },
  postID: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Post', 
    required: true 
  },
  parentCommentID: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Comment', 
    default: null 
  },
});

commentSchema.virtual('url').get(function () {
  return `comments/${this._id}`;
});

module.exports = mongoose.model('Comment', commentSchema);