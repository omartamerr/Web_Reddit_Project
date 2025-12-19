import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';

const CommunityPage = () => {
  const { id } = useParams();
  const [community, setCommunity] = useState(null);
  const [posts, setPosts] = useState([]); // Store posts here
  const [isMember, setIsMember] = useState(false);
  const [loading, setLoading] = useState(true);

  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1. Fetch Community Info
        const commRes = await axios.get(`http://localhost:5000/api/communities/${id}`);
        setCommunity(commRes.data);
        
        if (user && commRes.data.members.some(member => member._id === user._id)) {
          setIsMember(true);
        }

        // 2. Fetch Posts for this Community (NEW)
        const postsRes = await axios.get(`http://localhost:5000/api/posts/community/${id}`);
        setPosts(postsRes.data);
        
        setLoading(false);
      } catch (error) {
        console.error(error);
        setLoading(false);
      }
    };
    fetchData();
  }, [id, user?._id]);

  const handleJoinLeave = async () => {
    if (!user) return alert("Please login to join");
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const res = await axios.put(`http://localhost:5000/api/communities/${id}/join`, {}, config);
      setIsMember(!isMember);
      setCommunity(prev => ({ ...prev, members: res.data.members }));
    } catch (error) {
      alert("Error joining/leaving community");
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!community) return <div>Community not found</div>;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      
      {/* Banner & Header */}
      <div style={{ backgroundColor: '#0079D3', padding: '40px', color: 'white', borderRadius: '5px 5px 0 0' }}>
        <h1 style={{ margin: 0 }}>r/{community.name}</h1>
      </div>
      <div style={{ backgroundColor: 'white', padding: '20px', border: '1px solid #ccc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <strong>{community.name}</strong>
          <p style={{ margin: '5px 0', color: '#555' }}>{community.description}</p>
          <small>{community.members.length} Members</small>
        </div>
        <button 
          onClick={handleJoinLeave}
          style={{ 
            padding: '10px 20px', borderRadius: '20px', 
            border: isMember ? '1px solid #0079D3' : 'none',
            backgroundColor: isMember ? 'white' : '#0079D3', 
            color: isMember ? '#0079D3' : 'white', 
            cursor: 'pointer', fontWeight: 'bold'
          }}
        >
          {isMember ? 'Joined' : 'Join Community'}
        </button>
      </div>

      {/* Posts List (NEW) */}
      <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {posts.length === 0 ? (
          <p style={{ textAlign: 'center' }}>No posts in this community yet.</p>
        ) : (
          posts.map((post) => (
            <div key={post._id} style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '5px', backgroundColor: 'white' }}>
              <small style={{ color: '#555' }}>Posted by u/{post.author?.username}</small>
              
              <Link to={`/post/${post._id}`} style={{ textDecoration: 'none', color: 'black' }}>
                <h2 style={{ margin: '10px 0', cursor: 'pointer' }}>{post.title}</h2>
              </Link>
              
              <p>{post.content}</p>
              
              <div style={{ marginTop: '15px', color: '#555' }}>
                ⬆️ {post.upvotes.length} Upvotes • 💬 {post.comments.length} Comments
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
};

export default CommunityPage;