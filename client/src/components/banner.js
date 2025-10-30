import React, { useState } from 'react';
import axios from 'axios';
import '../stylesheets/banner.css';

function Banner({ onSearchResults, onCreatePost }) {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearchInput = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleSearchSubmit = async (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      try {
        const response = await axios.get(
          `http://localhost:8000/api/posts/search?term=${encodeURIComponent(searchTerm)}`
        );
        onSearchResults(response.data);
      } catch (error) {
        console.error("Error fetching search results:", error);
      }
    }
  };
  

  const handleCreatePostClick = () => {
    onCreatePost();
  };

  return (
    <header className="banner">
      <h1 className="banner__title">
        <a href="/" className="banner__link">phreddit</a>
      </h1>

      <input
        type="text"
        className="banner__search"
        placeholder="Search Phreddit..."
        value={searchTerm}
        onChange={handleSearchInput}
        onKeyUp={handleSearchSubmit}
      />

      <button className="banner__create-post" onClick={handleCreatePostClick}>
        Create Post
      </button>
    </header>
  );
}

export default Banner;
