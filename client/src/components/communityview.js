import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../stylesheets/communityview.css';

function CommunityView({ currentCommunity, onCreatePost, onViewPost }) {
  const [communityPosts, setCommunityPosts] = useState([]);
  const [sortOrder, setSortOrder] = useState('Newest');
  const [linkFlairs, setLinkFlairs] = useState([]);

  // Fetch posts for the current community and link flairs from the backend
  useEffect(() => {
    const fetchCommunityData = async () => {
      if (currentCommunity && currentCommunity._id) {
        try {
          // Fetch posts that belong to the current community using the community's _id
          const postsResponse = await axios.get('http://localhost:8000/api/posts', {
            params: { community: currentCommunity._id }, // Use community _id to filter posts
          });
          setCommunityPosts(postsResponse.data);

          const flairsResponse = await axios.get('http://localhost:8000/api/linkFlairs');
          setLinkFlairs(flairsResponse.data);
        } catch (error) {
          console.error("Error fetching community posts or link flairs:", error);
        }
      }
    };

    fetchCommunityData();
  }, [currentCommunity]); // Re-fetch when the current community changes

  // Sort posts based on selected order
  const sortPosts = (order) => {
    let sortedPosts;
    if (order === 'Newest') {
      sortedPosts = [...communityPosts].sort(
        (a, b) => new Date(b.postedDate) - new Date(a.postedDate)
      );
    } else if (order === 'Oldest') {
      sortedPosts = [...communityPosts].sort(
        (a, b) => new Date(a.postedDate) - new Date(b.postedDate)
      );
    } else if (order === 'Active') {
      sortedPosts = [...communityPosts].sort(
        (a, b) => b.commentIDs.length - a.commentIDs.length
      );
    }
    setSortOrder(order);
    setCommunityPosts(sortedPosts);
  };

  if (!currentCommunity) {
    return <div>No community selected.</div>;
  }

  const createdDate = currentCommunity.startDate
    ? new Date(currentCommunity.startDate).toLocaleString()
    : '';
  const postCount = communityPosts.length;
  const memberCount = currentCommunity.memberCount || 0;

  return (
    <div className="community-page">
      <div className="community-header">
        <h1 className="community-header__title">{currentCommunity.name}</h1>
        <p className="community-description">{currentCommunity.description}</p>
        <p className="community-created">Created {createdDate}</p>
        <p>{postCount} posts | {memberCount} members</p>
      </div>

      <div className="community-header__buttons">
        <button
          onClick={() => sortPosts('Newest')}
          className={sortOrder === 'Newest' ? 'active' : ''}
        >Newest</button>
        <button
          onClick={() => sortPosts('Oldest')}
          className={sortOrder === 'Oldest' ? 'active' : ''}
        >Oldest</button>
        <button
          onClick={() => sortPosts('Active')}
          className={sortOrder === 'Active' ? 'active' : ''}
        >Active</button>
      </div>

      <hr />

      <div className="post-list">
        {communityPosts.map((post) => (
          <div key={post._id} className="post-listing">
            <p className="post-meta">
              {post.postedBy} | {new Date(post.postedDate).toLocaleString()}
            </p>
            <h2
              onClick={() => onViewPost(post._id)} // Call the onViewPost prop with the post's ID
              style={{ cursor: 'pointer', color: 'blue' }}
            >{post.title}</h2>
            {post.linkFlairID && (
              <span className="post-flair">
                {linkFlairs.find((lf) => lf._id === post.linkFlairID)?.content}
              </span>
            )}
            <p>{post.content.substring(0, 80)}...</p>
            <div className="post-stats">
              <span>{post.views} views</span> | <span>{post.commentIDs.length} comments</span>
            </div>
            <hr className="post-separator" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default CommunityView;
