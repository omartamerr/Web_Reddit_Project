import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const CreateCommunityPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });

  const navigate = useNavigate();
  const { name, description } = formData;

  const onChange = (e) => {
    setFormData((prevState) => ({
      ...prevState,
      [e.target.name]: e.target.value,
    }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    // 1. Get the token from localStorage
    const user = JSON.parse(localStorage.getItem('user'));
    const token = user ? user.token : null;

    if (!token) {
      alert("You must be logged in!");
      navigate('/login');
      return;
    }

    // 2. Send the request with the Token
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };

    try {
      await axios.post('http://localhost:5000/api/communities', formData, config);
      alert('Community Created Successfully!');
      navigate('/'); // Go back home
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create community';
      alert(message);
    }
  };

  return (
    <div style={{ maxWidth: '500px', margin: '50px auto', padding: '20px', border: '1px solid #ccc' }}>
      <h1>Create a Community</h1>
      <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        
        <div>
          <label style={{ display: 'block', marginBottom: '5px' }}>Name</label>
          <input
            type="text"
            name="name"
            value={name}
            onChange={onChange}
            placeholder="e.g. programming"
            required
            style={{ width: '100%', padding: '8px' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '5px' }}>Description</label>
          <textarea
            name="description"
            value={description}
            onChange={onChange}
            placeholder="What is this community about?"
            required
            style={{ width: '100%', padding: '8px', minHeight: '100px' }}
          />
        </div>

        <button type="submit" style={{ padding: '10px', backgroundColor: 'black', color: 'white', cursor: 'pointer' }}>
          Create Community
        </button>
      </form>
    </div>
  );
};

export default CreateCommunityPage;