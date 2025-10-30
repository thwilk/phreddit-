import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../stylesheets/sidebar.css';

function Sidebar({ currentView, setCurrentView, currentCommunity, setCurrentCommunity }) {
  const [communities, setCommunities] = useState([]);
  const phredditOrange = '#FF4500';
  const lightGrey = '#D3D3D3';
  const [isCreating, setIsCreating] = useState(false);

  // Fetch communities from the backend when the component mounts
  useEffect(() => {
    axios.get('http://localhost:8000/api/communities')
      .then(response => {
        setCommunities(response.data);
      })
      .catch(error => {
        console.error("Error fetching communities:", error);
      });
  }, []);

  const handleHomeClick = () => {
    setCurrentView('Home');
    setCurrentCommunity(null);
  };

  const handleCreateCommunityClick = () => {
    if (isCreating) return;
    setIsCreating(true);
    setCurrentView('CreateCommunity');
    setCurrentCommunity(null);
  };

  const handleCommunityClick = (community) => {
    setCurrentView('Community');
    setCurrentCommunity(community);
  };

  return (
    <nav className="sidebar" style={{ backgroundColor: 'white', borderRight: '1px solid black', padding: '10px' }}>
      {/* Home Link */}
      <div style={{ marginBottom: '20px' }}>
        <div
          onClick={handleHomeClick}
          style={{
            backgroundColor: currentView === 'Home' ? phredditOrange : lightGrey,
            color: 'black',
            padding: '10px',
            cursor: 'pointer',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = phredditOrange)}
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor =
              currentView === 'Home' ? phredditOrange : lightGrey)
          }
        >
          Home
        </div>
      </div>

      {/* Delimiter */}
      <hr style={{ borderColor: 'black' }} />

      {/* Communities Header */}
      <h3 style={{ textAlign: 'left' }}>Communities</h3>

      {/* Create Community Button */}
      <div
        onClick={handleCreateCommunityClick}
        style={{
          backgroundColor: currentView === 'CreateCommunity' ? phredditOrange : 'grey',
          color: 'black',
          padding: '10px',
          cursor: 'pointer',
          marginBottom: '10px',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = phredditOrange)}
        onMouseLeave={(e) =>
          (e.currentTarget.style.backgroundColor =
            currentView === 'CreateCommunity' ? phredditOrange : 'grey')
        }
      >
        Create Community
      </div>

      {/* Communities List */}
      <ul style={{ listStyleType: 'none', padding: 0 }}>
        {communities.map((community) => (
          <li
            key={community._id}  // Use unique MongoDB ID for key
            onClick={() => handleCommunityClick(community)}
            style={{
              backgroundColor:
                currentCommunity && currentCommunity._id === community._id
                  ? '#ADD8E6' 
                  : 'transparent',
              padding: '8px',
              cursor: 'pointer',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = phredditOrange)}
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor =
                currentCommunity && currentCommunity._id === community._id
                  ? '#ADD8E6'
                  : 'transparent')
            }
          >
            {community.name}
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default Sidebar;
