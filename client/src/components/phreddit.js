import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Banner from './banner';
import HomePage from './homepage';
import NewPostPage from './newpostpage';
import PostPageView from './postpageview';
import SearchResultsPage from './search';
import Sidebar from './sidebar';
import CommunityView from './communityview';
import NewCommunityPage from './NewCommunityPage';

function Phreddit() {
  const [posts, setPosts] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [currentView, setCurrentView] = useState('Home');
  const [currentPostID, setCurrentPostID] = useState(null);
  const [currentCommunity, setCurrentCommunity] = useState(null);
  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const [sortOrder, setSortOrder] = useState('Newest');

  // Fetch posts and communities from the backend on initial load
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await axios.get('http://localhost:8000/api/posts');
        setPosts(response.data);
      } catch (error) {
        console.error("Error fetching posts:", error);
      }
    };

    const fetchCommunities = async () => {
      try {
        const response = await axios.get('http://localhost:8000/api/communities');
        setCommunities(response.data);
      } catch (error) {
        console.error("Error fetching communities:", error);
      }
    };

    fetchPosts();
    fetchCommunities();
  }, []);

  const sortPostsFunction = (order, postsToSort) => {
    let sortedPosts = [...postsToSort];
    if (order === 'Newest') {
      sortedPosts.sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate));
    } else if (order === 'Oldest') {
      sortedPosts.sort((a, b) => new Date(a.postedDate) - new Date(b.postedDate));
    } else if (order === 'Active') {
      sortedPosts.sort((a, b) => b.commentIDs.length - a.commentIDs.length);
    }
    return sortedPosts;
  };

  const sortPosts = (order) => {
    let sortedPosts = sortPostsFunction(order, posts);
    setSortOrder(order);
    setPosts(sortedPosts);
  };

  const handleViewPost = (postID) => {
    axios.put(`http://localhost:8000/api/posts/${postID}/view`)
      .then(() => {
        setCurrentPostID(postID);
        setCurrentView('PostPage');
      })
      .catch(error => {
        console.error("Error incrementing post views:", error);
      });
  };

  const handleBack = () => {
    setCurrentPostID(null);
    setCurrentView('Home');
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
    setIsSearching(true);
    setCurrentView('SearchResults');
  };

  const handleCreatePost = () => {
    setIsCreatingPost(true);
    setCurrentView('CreatePost');
  };

  const addPost = (newPost) => {
    setPosts((prevPosts) => [newPost, ...prevPosts]);
    setIsCreatingPost(false);
    setCurrentView('Home');
  };

  const handleCreateCommunity = (newCommunity) => {
    setCommunities((prevCommunities) => [newCommunity, ...prevCommunities]);
    setCurrentCommunity(newCommunity);
    setCurrentView('Community');
  };

  const onSubmitComment = (newComment) => {
    axios.post('http://localhost:8000/api/comments', newComment)
      .then(response => {
        // Update the corresponding post's commentIDs
        setPosts((prevPosts) => prevPosts.map(post =>
          post._id === response.data.postID
            ? { ...post, commentIDs: [response.data._id, ...post.commentIDs] }
            : post
        ));
      })
      .catch(error => {
        console.error("Error adding comment:", error);
      });
  };

  const renderMainContent = () => {
    switch (currentView) {
      case 'Home':
        return (
          <HomePage
            posts={posts}
            sortOrder={sortOrder}
            sortPosts={sortPosts}
            onCreatePost={handleCreatePost}
            onViewPost={handleViewPost}
          />
        );
      case 'PostPage':
        return (
          <PostPageView
            postID={currentPostID}
            onBack={handleBack}
            onSubmitComment={onSubmitComment}
          />
        );
      case 'Community':
        return (
          <CommunityView
            currentCommunity={currentCommunity}
            onCreatePost={handleCreatePost}
            onViewPost={handleViewPost}
          />
        );
      case 'CreatePost':
        return (
          <NewPostPage
            communities={communities}
            addPost={addPost}
            onCancel={() => setCurrentView('Home')}
          />
        );
      case 'CreateCommunity':
        return (
          <NewCommunityPage
            onCreateCommunity={handleCreateCommunity}
          />
        );
      case 'SearchResults':
        return (
          <SearchResultsPage
            searchTerm={searchTerm}
            posts={posts.filter(post => post.title.toLowerCase().includes(searchTerm.toLowerCase()))}
          />
        );
      default:
        return (
          <HomePage
            posts={posts}
            sortOrder={sortOrder}
            sortPosts={sortPosts}
            onCreatePost={handleCreatePost}
            onViewPost={handleViewPost}
          />
        );
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <Banner onSearch={handleSearch} onCreatePost={handleCreatePost} />
      <div style={{ display: 'flex', flex: 1 }}>
        <Sidebar
          currentView={currentView}
          setCurrentView={setCurrentView}
          currentCommunity={currentCommunity}
          setCurrentCommunity={setCurrentCommunity}
          communities={communities}
        />
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {renderMainContent()}
        </div>
      </div>
    </div>
  );
}

export default Phreddit;
