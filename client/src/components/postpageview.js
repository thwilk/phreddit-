import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../stylesheets/postpageview.css';

function PostPageView({ postID, onBack }) {
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [isAddingComment, setIsAddingComment] = useState(false);
  const [commentContent, setCommentContent] = useState('');
  const [username, setUsername] = useState('');
  const [errors, setErrors] = useState({});
  const [parentCommentID, setParentCommentID] = useState(null); // Track which comment the user is replying to

  // Fetch post and its comments from the backend
  useEffect(() => {
    const fetchPostAndComments = async () => {
      try {
        // Fetch post details
        const postResponse = await axios.get(`http://localhost:8000/api/posts/${postID}`);
        setPost(postResponse.data);

        // Fetch comments for this post
        const commentsResponse = await axios.get(`http://localhost:8000/api/comments`, {
          params: { postID }
        });
        setComments(commentsResponse.data);
      } catch (error) {
        console.error('Error fetching post or comments:', error);
      }
    };

    fetchPostAndComments();
  }, [postID]);

  const validateInput = () => {
    const validationErrors = {};

    if (!commentContent.trim()) {
      validationErrors.commentContent = 'Comment content is required.';
    } else if (commentContent.length > 500) {
      validationErrors.commentContent = 'Comment content should not exceed 500 characters.';
    }

    if (!username.trim()) {
      validationErrors.username = 'Username is required.';
    }

    return validationErrors;
  };

  const handleSubmitComment = async () => {
    const validationErrors = validateInput();
    if (Object.keys(validationErrors).length === 0) {
      try {
        // Prepare the new comment data
        const newComment = {
          content: commentContent,
          commentedBy: username,
          postID,
          commentedDate: new Date(),
          parentCommentID: parentCommentID || null, // Include parent comment ID for replies
        };

        // Add new comment to the backend
        const response = await axios.post('http://localhost:8000/api/comments', newComment);
        
        // Update local comments list
        setComments([response.data, ...comments]);
        
        // Clear form and reset states
        setCommentContent('');
        setUsername('');
        setErrors({});
        setIsAddingComment(false);
        setParentCommentID(null); // Reset the parent comment ID after submission
      } catch (error) {
        console.error('Error submitting comment:', error);
      }
    } else {
      setErrors(validationErrors);
    }
  };

  // Handle replying to a comment
  const handleReplyClick = (commentID) => {
    setParentCommentID(commentID); // Set the parent comment ID for nested comments
    setIsAddingComment(true); // Show the comment form
  };

  if (!post) {
    return <div>Loading post...</div>;
  }

  return (
    <div className="post-page-view">
      <button onClick={onBack} className="back-button">Back to Home</button>
      <h1>{post.title}</h1>
      <p className="post-meta">
        {post.postedBy} | {new Date(post.postedDate).toLocaleString()}
      </p>
      <div className="post-content">{post.content}</div>
      <div className="post-stats">
        <span>{post.views} views</span> | <span>{comments.length} comments</span>
      </div>

      {/* Add Comment Button */}
      <button
        className="add-comment-button"
        onClick={() => setIsAddingComment(!isAddingComment)}
      >
        {isAddingComment ? 'Cancel' : 'Add a Comment'}
      </button>

      {/* Add Comment Form */}
      {isAddingComment && (
        <div className="comment-form">
          <label>Comment Content (required, max 500 characters)</label>
          <textarea
            value={commentContent}
            onChange={(e) => setCommentContent(e.target.value)}
          />
          {errors.commentContent && <p className="error">{errors.commentContent}</p>}

          <label>Username (required)</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          {errors.username && <p className="error">{errors.username}</p>}

          <button onClick={handleSubmitComment}>Submit Comment</button>
        </div>
      )}

      {/* Comments Section */}
      <div className="comment-section">
        {comments.length > 0 ? (
          comments.map((comment) => (
            <div key={comment._id} className="comment-card">
              <p className="comment-meta">
                {comment.commentedBy} | {new Date(comment.commentedDate).toLocaleString()}
              </p>
              <p className="comment-content">{comment.content}</p>

              {/* Reply Button */}
              <button
                className="reply-button"
                onClick={() => handleReplyClick(comment._id)}
              >
                Reply
              </button>

              {/* Display nested comments */}
              {comment.commentIDs.length > 0 && (
                <div className="nested-comments">
                  {comment.commentIDs.map((nestedCommentID) => {
                    const nestedComment = comments.find(c => c._id === nestedCommentID);
                    return (
                      nestedComment && (
                        <div key={nestedComment._id} className="nested-comment">
                          <p className="comment-meta">
                            {nestedComment.commentedBy} | {new Date(nestedComment.commentedDate).toLocaleString()}
                          </p>
                          <p className="comment-content">{nestedComment.content}</p>
                        </div>
                      )
                    );
                  })}
                </div>
              )}
            </div>
          ))
        ) : (
          <p>No comments yet. Be the first to comment!</p>
        )}
      </div>
    </div>
  );
}

export default PostPageView;
