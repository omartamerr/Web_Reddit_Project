import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const HomePage = () => {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPosts = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/posts');
                setPosts(response.data);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching posts:', error);
                setLoading(false);
            }
        };

        fetchPosts();
    }, []);

    // ... existing imports and useEffect ...

    const handleVote = async (postId, type) => {
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user) return alert("Please login to vote");

        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            // Call the API: type is either 'upvote' or 'downvote'
            await axios.put(`http://localhost:5000/api/posts/${postId}/${type}`, {}, config);

            // Refresh posts to see the new number
            const response = await axios.get('http://localhost:5000/api/posts');
            setPosts(response.data);
        } catch (error) {
            console.error(error);
        }
    };

    // ... return ...

    if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>Loading...</div>;

    return (
        <div className="page-layout" style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>

            {/* Left Sidebar */}
            <aside className="left-sidebar">
                <div className="reddit-card" style={{ padding: '12px' }}>
                    <h3 style={{ margin: 0 }}>Home</h3>
                    <nav style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <a href="#" style={{ color: '#1c1c1c', textDecoration: 'none' }}>Popular</a>
                        <a href="#" style={{ color: '#1c1c1c', textDecoration: 'none' }}>All</a>
                        <a href="#" style={{ color: '#1c1c1c', textDecoration: 'none' }}>Communities</a>
                    </nav>
                </div>
            </aside>

            {/* Main Feed */}
            <main className="main-feed">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h1 style={{ margin: 0 }}>Reddit Clone Feed</h1>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <Link to="/create-post">
                            <button style={{ padding: '8px 12px', backgroundColor: 'black', color: 'white', cursor: 'pointer', borderRadius: 6 }}>
                                + Create Post
                            </button>
                        </Link>
                        <Link to="/create-community">
                            <button style={{ padding: '8px 12px', backgroundColor: '#0079D3', color: 'white', cursor: 'pointer', borderRadius: 6, border: 'none' }}>
                                + Create Community
                            </button>
                        </Link>
                    </div>
                </div>

                {/* Posts Feed */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {posts.length === 0 ? (
                        <p>No posts yet. Be the first to post!</p>
                    ) : (
                        posts.map((post) => (
                            <article key={post._id} className="reddit-card" style={{ padding: '16px' }}>

                                <small style={{ color: '#555' }}>
                                    Posted in <Link to={`/r/${post.community?._id}`}><strong>{post.community?.name || 'Unknown'}</strong></Link> by u/{post.author?.username || 'Unknown'}
                                </small>

                                <Link to={`/post/${post._id}`} style={{ textDecoration: 'none', color: 'black' }}>
                                    <h2 style={{ margin: '10px 0', cursor: 'pointer' }}>{post.title}</h2>
                                </Link>

                                <p style={{ marginTop: 8 }}>{post.content}</p>

                                <div style={{ marginTop: '12px', display: 'flex', gap: '16px', alignItems: 'center' }}>
                                    <button onClick={() => handleVote(post._id, 'upvote')} style={{ cursor: 'pointer' }}>
                                        ⬆️ {post.upvotes.length}
                                    </button>
                                    <button onClick={() => handleVote(post._id, 'downvote')} style={{ cursor: 'pointer' }}>
                                        ⬇️ {post.downvotes.length}
                                    </button>
                                    <span>💬 {post.comments.length} Comments</span>
                                </div>

                            </article>
                        ))
                    )}
                </div>
            </main>

            {/* Right Sidebar */}
            <aside className="right-sidebar">
                <div className="reddit-card" style={{ padding: '12px' }}>
                    <h3 style={{ margin: 0 }}>Popular Communities</h3>
                    <ul style={{ marginTop: 12, paddingLeft: 16 }}>
                        <li>r/explainlikeimfive</li>
                        <li>r/AMA</li>
                        <li>r/AskReddit</li>
                        <li>r/technology</li>
                    </ul>
                </div>
            </aside>

        </div>
    );
};

export default HomePage;