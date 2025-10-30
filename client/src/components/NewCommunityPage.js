import React, { useState } from 'react';
import axios from 'axios';
import '../stylesheets/newcommunity.css';

function NewCommunityPage({ onCreateCommunity }) {
  const [communityName, setCommunityName] = useState('');
  const [communityDescription, setCommunityDescription] = useState('');
  const [creatorUsername, setCreatorUsername] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateInput = () => {
    const validationErrors = {};

    if (!communityName.trim()) {
      validationErrors.communityName = 'Community name is required.';
    } else if (communityName.length > 100) {
      validationErrors.communityName = 'Community name should not exceed 100 characters.';
    }

    if (!communityDescription.trim()) {
      validationErrors.communityDescription = 'Community description is required.';
    } else if (communityDescription.length > 500) {
      validationErrors.communityDescription = 'Community description should not exceed 500 characters.';
    }

    if (!creatorUsername.trim()) {
      validationErrors.creatorUsername = 'Creator username is required.';
    }

    setErrors(validationErrors);
    return Object.keys(validationErrors).length === 0;
  };

  const handleCreateCommunity = async (e) => {
    e.preventDefault();
    if (isSubmitting || !validateInput()) return;
  
    setIsSubmitting(true); // Disable multiple submissions
  
    const newCommunity = {
      name: communityName,
      description: communityDescription,
      members: [creatorUsername],
      memberCount: 1,
      startDate: new Date(),
    };
  
    try {
      const response = await axios.post('http://localhost:8000/api/communities', newCommunity);
      onCreateCommunity(response.data); // Pass the created community data back to the parent component
  
      // Reset form fields
      setCommunityName('');
      setCommunityDescription('');
      setCreatorUsername('');
      setErrors({});
    } catch (error) {
      console.error('Error creating community:', error);
      setErrors({ general: 'There was an error creating the community. Please try again.' });
    } finally {
      setIsSubmitting(false); // Re-enable button after request finishes
    }
  };
  

  return (
    <div className="new-community-page">
      <h1>Create a New Community</h1>

      {/* Display error message if there was a general error during submission */}
      {errors.general && <p className="error" style={{ color: 'red' }}>{errors.general}</p>}

      {/* Community Name Input */}
      <div>
        <label>Community Name (required, max 100 characters)</label>
        <input
          type="text"
          value={communityName}
          onChange={(e) => setCommunityName(e.target.value)}
          disabled={isSubmitting}
        />
        {errors.communityName && <p className="error" style={{ color: 'red' }}>{errors.communityName}</p>}
      </div>

      {/* Community Description Input */}
      <div>
        <label>Community Description (required, max 500 characters)</label>
        <textarea
          value={communityDescription}
          onChange={(e) => setCommunityDescription(e.target.value)}
          disabled={isSubmitting}
        />
        {errors.communityDescription && <p className="error" style={{ color: 'red' }}>{errors.communityDescription}</p>}
      </div>

      {/* Creator Username Input */}
      <div>
        <label>Creator Username (required)</label>
        <input
          type="text"
          value={creatorUsername}
          onChange={(e) => setCreatorUsername(e.target.value)}
          disabled={isSubmitting}
        />
        {errors.creatorUsername && <p className="error" style={{ color: 'red' }}>{errors.creatorUsername}</p>}
      </div>

      {/* Submit Button */}
      <button onClick={handleCreateCommunity} disabled={isSubmitting}>
        {isSubmitting ? 'Creating...' : 'Create Community'}
      </button>
    </div>
  );
}

export default NewCommunityPage;
