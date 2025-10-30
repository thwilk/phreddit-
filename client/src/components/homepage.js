import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../stylesheets/homepage.css';

function HomePage({ onViewPost }) {
  const [posts, setPosts] = useState([]);
  const [sortOrder, setSortOrder] = useState('Newest');
  const [communities, setCommunities] = useState([]);
  const [linkFlairs, setLinkFlairs] = useState([]);

  // Fetch posts, communities, and link flairs from the backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        const postsResponse = await axios.get('http://localhost:8000/api/posts');
        setPosts(postsResponse.data);

        const communitiesResponse = await axios.get('http://localhost:8000/api/communities');
        setCommunities(communitiesResponse.data);

        const flairsResponse = await axios.get('http://localhost:8000/api/linkFlairs');
        setLinkFlairs(flairsResponse.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, []);

  const sortPosts = (order) => {
    let sortedPosts;
    if (order === 'Newest') {
      sortedPosts = [...posts].sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate));
    } else if (order === 'Oldest') {
      sortedPosts = [...posts].sort((a, b) => new Date(a.postedDate) - new Date(b.postedDate));
    } else if (order === 'Active') {
      sortedPosts = [...posts].sort((a, b) => b.commentIDs.length - a.commentIDs.length);
    }
    setSortOrder(order);
    setPosts(sortedPosts);
  };

  useEffect(() => {
    sortPosts('Newest');
  }, []);

  return (
    <div className="home-page">
      <div className="home-header">
        <h1 className="home-header__title">All Posts</h1>
        <div className="home-header__buttons">
          <button
            onClick={() => sortPosts('Newest')}
            className={sortOrder === 'Newest' ? 'active' : ''}
          >
            Newest
          </button>
          <button
            onClick={() => sortPosts('Oldest')}
            className={sortOrder === 'Oldest' ? 'active' : ''}
          >
            Oldest
          </button>
          <button
            onClick={() => sortPosts('Active')}
            className={sortOrder === 'Active' ? 'active' : ''}
          >
            Active
          </button>
        </div>
      </div>

      <p>{posts.length} posts</p>
      <hr />

      <div className="post-list" style={{ maxHeight: '100vh', overflowY: 'auto' }}>
        {posts.map((post) => (
          <div
            key={post._id}
            className="post-listing"
            onClick={() => onViewPost(post._id)}
            style={{ cursor: 'pointer' }}
          >
            <p className="post-meta">
              {
                communities.find((c) => c._id === post.community)?._id === post.community // Ensure the community is selected correctly
                ? communities.find((c) => c._id === post.community)?.name
                : 'Unknown Community'
              } | {post.postedBy} | {new Date(post.postedDate).toLocaleString()}
            </p>
            <h2>{post.title}</h2>
            {post.linkFlairID && (
              <span className="post-flair">
                {
                  linkFlairs.find((lf) => lf._id === post.linkFlairID)?.content || 'No Link Flair'
                }
              </span>
            )}
            <p>{post.content.substring(0, 80)}...</p>
            <div className="post-stats">
              <span>{post.views} views</span> | <span>{post.commentIDs?.length || 0} comments</span>
            </div>
            <hr className="post-separator" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default HomePage;
