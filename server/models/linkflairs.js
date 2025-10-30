const mongoose = require('mongoose');

const linkFlairSchema = new mongoose.Schema({
  linkFlairID: {
    type: String,
    required: true,
    unique: true,
    default: () => `linkFlair_${Date.now()}`
  },
  content: { 
    type: String, 
    required: true, 
    maxlength: 30 
  },
});

linkFlairSchema.virtual('url').get(function () {
  return `linkflairs/${this._id}`;
});

module.exports = mongoose.model('LinkFlair', linkFlairSchema);