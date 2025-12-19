import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';

const ProfilePage = () => {
  const { username } = useParams();
  const [profile, setProfile] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [bio, setBio] = useState('');
  
  const currentUser = JSON.parse(localStorage.getItem('user'));
  const isMyProfile = currentUser && currentUser.username === username;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const profileRes = await axios.get(`http://localhost:5000/api/users/profile/${username}`);
        setProfile(profileRes.data);
        setBio(profileRes.data.bio || '');

        const postsRes = await axios.get('http://localhost:5000/api/posts');
        const myPosts = postsRes.data.filter(p => p.author.username === username);
        setUserPosts(myPosts);
      } catch (error) {
        console.error(error);
      }
    };
    fetchData();
  }, [username]);

  const handleSaveBio = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${currentUser.token}` } };
      await axios.put('http://localhost:5000/api/users/profile', { bio }, config);
      setProfile({ ...profile, bio });
      setIsEditing(false);
    } catch (error) {
      alert("Error saving bio");
    }
  };

  if (!profile) return <div style={{padding: '20px'}}>Loading...</div>;

  return (
    <div>
      {/* 1. Header Navigation Tabs (Visual only for now) */}
      <div style={{ backgroundColor: 'white', padding: '0 20px', display: 'flex', justifyContent: 'center', borderBottom: '1px solid #ccc' }}>
         <div style={{ width: '100%', maxWidth: '1000px', display: 'flex', gap: '20px' }}>
            {['Overview', 'Posts', 'Comments', 'Saved', 'Hidden'].map(tab => (
              <div key={tab} style={{ 
                padding: '15px 5px', 
                cursor: 'pointer', 
                fontWeight: tab === 'Overview' ? 'bold' : 'normal',
                borderBottom: tab === 'Overview' ? '3px solid #0079D3' : 'none',
                color: tab === 'Overview' ? 'black' : '#777'
              }}>
                {tab}
              </div>
            ))}
         </div>
      </div>

      {/* 2. Main Content Area */}
      <div style={{ maxWidth: '1000px', margin: '0 auto', paddingTop: '20px', display: 'flex', gap: '24px', padding: '20px' }}>
        
        {/* LEFT COLUMN: POSTS */}
        <div style={{ flex: 2 }}>
          {userPosts.length === 0 ? (
            <div style={{ textAlign: 'center', marginTop: '50px' }}>
              <div style={{ fontSize: '40px', marginBottom: '20px' }}>🤖</div>
              <h3 style={{ color: '#1c1c1c' }}>{username} hasn't posted anything yet.</h3>
            </div>
          ) : (
            userPosts.map(post => (
              <div key={post._id} className="reddit-card" style={{ padding: '10px', display: 'flex', gap: '10px' }}>
                 {/* Vote Sidebar */}
                 <div style={{ width: '40px', backgroundColor: '#F8F9FA', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '8px 0' }}>
                    <div>⬆️</div>
                    <div style={{ fontWeight: 'bold', margin: '5px 0' }}>{post.upvotes.length}</div>
                    <div>⬇️</div>
                 </div>
                 {/* Post Content */}
                 <div style={{ flex: 1, padding: '5px' }}>
                    <small style={{ color: '#787C7E' }}>Posted by u/{post.author.username}</small>
                    <h3 style={{ margin: '5px 0' }}>{post.title}</h3>
                    <p style={{ fontSize: '14px', lineHeight: '1.5' }}>{post.content}</p>
                    <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#787C7E', marginTop: '10px' }}>
                       💬 {post.comments.length} Comments
                    </div>
                 </div>
              </div>
            ))
          )}
        </div>

        {/* RIGHT COLUMN: PROFILE CARD (The one from your screenshot) */}
        <div style={{ flex: 1 }}>
          <div className="reddit-card" style={{ position: 'relative', overflow: 'visible' }}>
            
            {/* Blue Banner */}
            <div style={{ height: '90px', backgroundColor: '#33a8ff', borderRadius: '4px 4px 0 0' }}></div>
            
            {/* Avatar (Overlapping) */}
            <div style={{ 
              width: '80px', height: '80px', backgroundColor: 'white', borderRadius: '10px', 
              position: 'absolute', top: '50px', left: '20px', border: '4px solid white',
              backgroundImage: 'url(https://www.redditstatic.com/avatars/defaults/v2/avatar_default_1.png)',
              backgroundSize: 'cover'
            }}></div>

            <div style={{ padding: '12px', marginTop: '30px' }}>
              
              <h2 style={{ fontSize: '22px', marginBottom: '2px' }}>{profile.username}</h2>
              <p style={{ color: '#787C7E', fontSize: '12px', margin: 0 }}>u/{profile.username}</p>
              
              {/* Action Buttons */}
              {isMyProfile && (
                 <button 
                  onClick={() => setIsEditing(!isEditing)} 
                  style={{ 
                    width: '100%', marginTop: '15px', padding: '8px', borderRadius: '20px',
                    backgroundImage: 'linear-gradient(to right, #ec008c, #fc6767)',
                    color: 'white', border: 'none', fontWeight: 'bold', cursor: 'pointer'
                  }}
                 >
                   {isEditing ? 'Cancel Editing' : 'Edit Profile'}
                 </button>
              )}

              {/* Bio Stats */}
              <div style={{ marginTop: '15px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <div>
                    <div style={{ fontWeight: 'bold' }}>1</div>
                    <div style={{ fontSize: '12px', color: '#777' }}>Karma</div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 'bold' }}>{new Date(profile.createdAt).toLocaleDateString()}</div>
                    <div style={{ fontSize: '12px', color: '#777' }}>Cake Day</div>
                  </div>
                </div>
                
                {isEditing ? (
                  <>
                    <textarea 
                      value={bio} 
                      onChange={(e) => setBio(e.target.value)}
                      style={{ width: '95%', padding: '5px', borderRadius: '4px', border: '1px solid #ccc' }} 
                    />
                    <button onClick={handleSaveBio} className="btn-primary" style={{ marginTop: '5px', width: '100%' }}>Save Bio</button>
                  </>
                ) : (
                  <p style={{ fontSize: '14px', marginTop: '10px' }}>{profile.bio || "No description provided."}</p>
                )}
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default ProfilePage;