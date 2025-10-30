const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  postID: { 
    type: String, 
    required: true, 
    unique: true,
    default: () => `post_${Date.now()}`
  },
  title: { 
    type: String, 
    required: true, 
    maxlength: 100 
  },
  content: { 
    type: String, 
    required: true 
  },
  linkFlairID: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'LinkFlair', 
    default: null 
  },
  postedBy: { 
    type: String, 
    required: true 
  },
  postedDate: { 
    type: Date, 
    default: Date.now 
  },
  commentIDs: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Comment' 
  }],
  views: { 
    type: Number, 
    default: 0 
  },
  community: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Community', 
    required: true 
  },
});

postSchema.virtual('url').get(function () {
  return `posts/${this._id}`;
});

module.exports = mongoose.model('Post', postSchema);