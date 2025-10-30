import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../stylesheets/newpostpage.css';

function NewPostPage({ addPost, onCancel, communities }) {
  const [title, setTitle] = useState('');
  const [community, setCommunity] = useState('');
  const [content, setContent] = useState('');
  const [username, setUsername] = useState('');
  const [selectedFlair, setSelectedFlair] = useState('');
  const [newFlair, setNewFlair] = useState('');
  const [errors, setErrors] = useState({});
  const [linkFlairs, setLinkFlairs] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const flairResponse = await axios.get('http://localhost:8000/api/linkFlairs');
        setLinkFlairs(flairResponse.data);
      } catch (error) {
        console.error("Error fetching link flairs:", error);
      }
    };

    fetchData();
  }, []);

  const validateInputs = () => {
    const newErrors = {};
    if (!title || title.length > 100) {
      newErrors.title = 'Title is required and must be less than 100 characters.';
    }
    if (!community) {
      newErrors.community = 'Please select a community.';
    }
    if (!content) {
      newErrors.content = 'Content is required.';
    }
    if (!username) {
      newErrors.username = 'Username is required.';
    }
    if (newFlair && newFlair.length > 30) {
      newErrors.newFlair = 'New link flair must be less than 30 characters.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateInputs() || isSubmitting) return;

    setIsSubmitting(true); // Disable submit while processing

    let linkFlairID = selectedFlair;

    if (newFlair) {
      try {
        const flairResponse = await axios.post('http://localhost:8000/api/linkFlairs', {
          linkFlairID: `linkFlair_${Date.now()}`, // Generate linkFlairID
          content: newFlair
        });
        linkFlairID = flairResponse.data._id;
      } catch (error) {
        console.error("Error creating new link flair:", error.response ? error.response.data : error.message);
        setIsSubmitting(false);
        return;
      }
    }

    const newPost = {
      title,
      content,
      postedBy: username,
      postedDate: new Date(),
      commentIDs: [],
      views: 0,
      linkFlairID: linkFlairID || null,
      community: community, // Ensure community is passed as ObjectId
    };

    try {
      const postResponse = await axios.post('http://localhost:8000/api/posts', newPost);
      addPost(postResponse.data); // Update the parent component with the new post
      onCancel(); // Close the form
    } catch (error) {
      console.error("Error creating post:", error);
    } finally {
      setIsSubmitting(false); // Re-enable the button
    }
  };

  return (
    <div className="new-post-page">
      <h2>Create a New Post</h2>
      <form className="new-post-form">
        <div className="form-group">
          <label htmlFor="community">Community (required):</label>
          <select
            id="community"
            value={community}
            onChange={(e) => setCommunity(e.target.value)}
            disabled={isSubmitting}
          >
            <option value="">Select a community</option>
            {communities.map((c) => (
              <option key={c._id} value={c._id}> {/* Use community's ObjectId */}
                {c.name}
              </option>
            ))}
          </select>
          {errors.community && <p className="error-text">{errors.community}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="title">Post Title (required, max 100 characters):</label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={100}
            disabled={isSubmitting}
          />
          {errors.title && <p className="error-text">{errors.title}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="linkFlair">Link Flair (optional):</label>
          <select
            id="linkFlair"
            value={selectedFlair}
            onChange={(e) => setSelectedFlair(e.target.value)}
            disabled={newFlair.length > 0 || isSubmitting}
          >
            <option value="">Select an existing link flair</option>
            {linkFlairs.map((lf) => (
              <option key={lf._id} value={lf._id}>
                {lf.content}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Or enter a new link flair"
            value={newFlair}
            onChange={(e) => setNewFlair(e.target.value)}
            maxLength={30}
            disabled={selectedFlair || isSubmitting}
          />
          {errors.newFlair && <p className="error-text">{errors.newFlair}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="content">Content (required):</label>
          <textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            disabled={isSubmitting}
          ></textarea>
          {errors.content && <p className="error-text">{errors.content}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="username">Username (required):</label>
          <input
            type="text"
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={isSubmitting}
          />
          {errors.username && <p className="error-text">{errors.username}</p>}
        </div>

        <div className="form-buttons">
          <button type="button" onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? 'Submitting...' : 'Submit Post'}
          </button>
          <button type="button" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default NewPostPage;
