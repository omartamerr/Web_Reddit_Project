import { Routes, Route } from 'react-router-dom';
import Navbar from './components/react/Navbar';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CreatePostPage from './pages/CreatePostPage';
import CreateCommunityPage from './pages/CreateCommunityPage';
import CommunityPage from './pages/CommunityPage';
import ProfilePage from './pages/ProfilePage';
import PostPage from './pages/PostPage';

function App() {
  return (
    <div>
      <Navbar />
      
      {/* Add margin-top so content isn't hidden behind the fixed Navbar */}
      <div style={{ marginTop: '64px', backgroundColor: '#DAE0E6', minHeight: 'calc(100vh - 64px)' }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/create-post" element={<CreatePostPage />} />
          <Route path="/create-community" element={<CreateCommunityPage />} />
          <Route path="/r/:id" element={<CommunityPage />} />
          <Route path="/u/:username" element={<ProfilePage />} />
          <Route path="/post/:id" element={<PostPage />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;