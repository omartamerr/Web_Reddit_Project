import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';

const PostPage = () => {
  const { id } = useParams(); // Get the ID from the URL (e.g., /post/123)
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);

  // Fetch Post and Comments when page loads
  useEffect(() => {
    const fetchData = async () => {
      try {
        // We need to fetch the single post manually from the list (or create a specific endpoint later)
        // For now, let's just fetch all posts and find the one we need (simple solution)
        const postRes = await axios.get('http://localhost:5000/api/posts');
        const foundPost = postRes.data.find((p) => p._id === id);
        setPost(foundPost);

        // Fetch comments for this post
        const commentsRes = await axios.get(`http://localhost:5000/api/comments/${id}`);
        setComments(commentsRes.data);
        
        setLoading(false);
      } catch (error) {
        console.error(error);
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  // Handle submitting a new comment
  const handleSubmitComment = async (e) => {
    e.preventDefault();
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) return alert("Please login to comment");

    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      
      const res = await axios.post(`http://localhost:5000/api/comments/${id}`, { content: newComment }, config);
      
      // Add the new comment to the list immediately
      setComments([res.data, ...comments]);
      setNewComment(''); // Clear text box
    } catch (error) {
      alert("Failed to post comment");
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!post) return <div>Post not found</div>;

  return (
    <div style={{ maxWidth: '800px', margin: '20px auto', padding: '20px' }}>
      
      {/* The Main Post */}
      <div style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '5px', backgroundColor: 'white', marginBottom: '20px' }}>
        <small>Posted by u/{post.author?.username}</small>
        <h1>{post.title}</h1>
        <p>{post.content}</p>
        <div style={{ marginTop: '10px', color: '#555' }}>
          ⬆️ {post.upvotes.length} Upvotes
        </div>
      </div>

      {/* Comment Form */}
      <form onSubmit={handleSubmitComment} style={{ marginBottom: '30px' }}>
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="What are your thoughts?"
          style={{ width: '100%', height: '100px', padding: '10px', marginBottom: '10px' }}
          required
        />
        <button type="submit" style={{ padding: '10px 20px', backgroundColor: 'black', color: 'white', cursor: 'pointer' }}>
          Comment
        </button>
      </form>

      {/* Comments List */}
      <h3>Comments ({comments.length})</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        {comments.map((comment) => (
          <div key={comment._id} style={{ padding: '15px', backgroundColor: '#f9f9f9', borderRadius: '5px' }}>
            <strong>u/{comment.author?.username || 'User'}</strong>
            <p style={{ marginTop: '5px' }}>{comment.content}</p>
          </div>
        ))}
      </div>

    </div>
  );
};

export default PostPage;