// Main App component - defines all application routes
import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import PopularPage from './pages/PopularPage';
import ExplorePage from './pages/ExplorePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CommunityPage from './pages/CommunityPage';
import CreateCommunityPage from './pages/CreateCommunityPage';
import CreatePostPage from './pages/CreatePostPage';
import PostPage from './pages/PostPage';
import ProfilePage from './pages/ProfilePage';
import './App.css';

function App() {
  return (
    <div className="app-container">
      <Routes>
        {/* Main feed pages */}
        <Route path="/" element={<HomePage />} />
        <Route path="/popular" element={<PopularPage />} />
        <Route path="/explore" element={<ExplorePage />} />
        
        {/* Authentication pages */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        
        {/* Community pages */}
        <Route path="/r/:communityName" element={<CommunityPage />} />
        <Route path="/create-community" element={<CreateCommunityPage />} />
        
        {/* Post pages */}
        <Route path="/create-post" element={<CreatePostPage />} />
        <Route path="/r/:communityName/create-post" element={<CreatePostPage />} />
        <Route path="/post/:postId" element={<PostPage />} />
        
        {/* Profile page */}
        <Route path="/u/:username" element={<ProfilePage />} />
      </Routes>
    </div>
  );
}

export default App;