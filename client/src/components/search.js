import React, { useState, useEffect } from 'react';

function SearchResultsPage({ searchTerm, posts, comments }) {
  const [filteredPosts, setFilteredPosts] = useState([]);

  useEffect(() => {
    if (searchTerm) {
      const searchTerms = searchTerm.toLowerCase().split(' ');

      const results = posts.filter(post => {
        const postMatches = searchTerms.some(term =>
          post.title.toLowerCase().includes(term) || post.content.toLowerCase().includes(term)
        );

        const commentsForPost = comments.filter(comment => post.commentIDs.includes(comment.commentID));
        const commentMatches = commentsForPost.some(comment =>
          searchTerms.some(term => comment.content.toLowerCase().includes(term))
        );

        return postMatches || commentMatches;
      });

      setFilteredPosts(results);
    }
  }, [searchTerm, posts, comments]);

  return (
    <div className="search-results-page">
      <div className="home-header">
        <h1 className="home-header__title">
          {filteredPosts.length > 0 ? `Results for: "${searchTerm}"` : `No results found for: "${searchTerm}"`}
        </h1>
      </div>

      <p>{filteredPosts.length} posts</p>
      <hr />

      <div className="post-list">
        {filteredPosts.map((post) => (
          <div key={post.postID} className="post-listing">
            <p className="post-meta">
              {post.communityName} | {post.postedBy} | {post.postedDate.toLocaleString()}
            </p>
            <h2>{post.title}</h2>
            <p>{post.content.substring(0, 80)}...</p>
            <div className="post-stats">
              <span>{post.views} views</span> | <span>{post.commentIDs.length} comments</span>
            </div>
            <hr className="post-separator" />
          </div>
        ))}

        {filteredPosts.length === 0 && (
          <div className="no-results">
            <img src="path_to_your_error_image.png" alt="No results" />
            <p>We couldn't find any results for your search query.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default SearchResultsPage;
