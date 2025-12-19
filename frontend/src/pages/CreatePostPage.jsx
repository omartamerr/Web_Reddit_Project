import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const CreatePostPage = () => {
  const [communities, setCommunities] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    communityId: ''
  });

  const navigate = useNavigate();

  // 1. Fetch communities for the dropdown when page loads
  useEffect(() => {
    const fetchCommunities = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/communities');
        setCommunities(response.data);
      } catch (error) {
        console.error('Error fetching communities:', error);
      }
    };
    fetchCommunities();
  }, []);

  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const user = JSON.parse(localStorage.getItem('user'));
    const token = user ? user.token : null;

    if (!token) {
      alert("Please login first");
      return;
    }

    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.post('http://localhost:5000/api/posts', formData, config);
      alert('Post Created!');
      navigate('/');
    } catch (error) {
      alert('Error creating post');
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '50px auto' }}>
      <h1>Create a Post</h1>
      <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        
        <select 
          name="communityId" 
          onChange={onChange} 
          required 
          style={{ padding: '10px' }}
          defaultValue=""
        >
          <option value="" disabled>Select a Community</option>
          {communities.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>

        <input
          type="text"
          name="title"
          placeholder="Title"
          onChange={onChange}
          required
          style={{ padding: '10px' }}
        />

        <textarea
          name="content"
          placeholder="Text (optional)"
          onChange={onChange}
          style={{ padding: '10px', minHeight: '100px' }}
        />

        <button type="submit" style={{ padding: '10px', backgroundColor: 'black', color: 'white', cursor: 'pointer' }}>
          Post
        </button>
      </form>
    </div>
  );
};

export default CreatePostPage;