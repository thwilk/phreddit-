const mongoose = require('mongoose');

const communitySchema = new mongoose.Schema({
  communityID: { 
    type: String, 
    required: true, 
    unique: true, 
    default: () => `community_${Date.now()}`
  },
  name: { 
    type: String, 
    required: true, 
    maxlength: 100 
  },
  description: { 
    type: String, 
    maxlength: 500 
  },
  startDate: { 
    type: Date, 
    default: Date.now 
  },
  postIDs: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Post' 
  }],
  members: [{ 
    type: String 
  }],
  memberCount: { 
    type: Number, 
    default: 0
  },
});

communitySchema.virtual('url').get(function () {
  return `communities/${this._id}`;
});

module.exports = mongoose.model('Community', communitySchema);