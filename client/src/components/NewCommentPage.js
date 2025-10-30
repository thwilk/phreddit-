import React, { useState } from 'react';
import axios from 'axios';
import '../stylesheets/communitypage.css';

function NewCommentPage({ postID, parentCommentID, onSubmitComment }) {
  const [commentContent, setCommentContent] = useState('');
  const [username, setUsername] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false); // Prevent multiple submissions

  const validateInput = () => {
    let errors = {};

    if (!commentContent.trim()) {
      errors.commentContent = 'Comment content is required.';
    } else if (commentContent.length > 500) {
      errors.commentContent = 'Comment content should not exceed 500 characters.';
    }

    if (!username.trim()) {
      errors.username = 'Username is required.';
    }

    return errors;
  };

  const handleSubmitComment = async () => {
    const validationErrors = validateInput();
    if (Object.keys(validationErrors).length === 0) {
      setIsSubmitting(true); // Disable submit while processing
      const newComment = {
        content: commentContent,
        commentedBy: username,
        commentedDate: new Date(),
        parentCommentID: parentCommentID || null, // Include parent comment if exists
        postID: postID, // Ensure the postID is linked to the comment
      };

      try {
        // Send new comment to the backend
        const response = await axios.post('http://localhost:8000/api/comments', newComment);
        onSubmitComment(response.data); // Update parent component with new comment

        // Reset form fields after successful submission
        setCommentContent('');
        setUsername('');
        setErrors({});
      } catch (error) {
        console.error('Error creating comment:', error);
        setErrors({ general: 'There was an error submitting your comment. Please try again later.' });
      } finally {
        setIsSubmitting(false); // Re-enable submit button
      }
    } else {
      setErrors(validationErrors);
    }
  };

  return (
    <div className="new-comment-page">
      <h1>Add a Comment</h1>
      <div className="comment-card">
        <label>Comment Content (required, max 500 characters)</label>
        <textarea
          value={commentContent}
          onChange={(e) => setCommentContent(e.target.value)}
          disabled={isSubmitting} // Disable textarea during submission
        />
        {errors.commentContent && <p className="error">{errors.commentContent}</p>}

        <label>Username (required)</label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          disabled={isSubmitting} // Disable input during submission
        />
        {errors.username && <p className="error">{errors.username}</p>}

        {errors.general && <p className="error">{errors.general}</p>}

        <button onClick={handleSubmitComment} disabled={isSubmitting}>
          {isSubmitting ? 'Submitting...' : 'Submit Comment'}
        </button>
      </div>
    </div>
  );
}

export default NewCommentPage;
