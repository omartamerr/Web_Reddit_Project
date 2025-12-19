import API from './api';

// Upload post image
export const uploadPostImage = async (file) => {
  const formData = new FormData();
  formData.append('image', file);

  const response = await API.post('/uploads/post-image', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data; // Returns: { url, publicId, width, height, format }
};

// Upload avatar
export const uploadAvatar = async (file) => {
  const formData = new FormData();
  formData.append('image', file);

  const response = await API.post('/uploads/avatar', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data; // Returns: { url, publicId, width, height, format }
};

// Upload community icon
export const uploadCommunityIcon = async (file) => {
  const formData = new FormData();
  formData.append('image', file);

  const response = await API.post('/uploads/community-icon', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data; // Returns: { url, publicId, width, height, format }
};

// Upload community banner
export const uploadCommunityBanner = async (file) => {
  const formData = new FormData();
  formData.append('image', file);

  const response = await API.post('/uploads/community-banner', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data; // Returns: { url, publicId, width, height, format }
};

// Upload user profile banner
export const uploadUserBanner = async (file) => {
  const formData = new FormData();
  formData.append('image', file);

  const response = await API.post('/uploads/user-banner', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data; // Returns: { url, publicId, width, height, format }
};

// Legacy function for backward compatibility (deprecated - use specific functions above)
export const uploadImage = async (file, type = 'posts') => {
  console.warn('uploadImage is deprecated. Use specific upload functions instead.');
  if (type === 'posts') {
    return uploadPostImage(file);
  } else if (type === 'avatars') {
    return uploadAvatar(file);
  } else if (type === 'communities') {
    // Default to icon for communities
    return uploadCommunityIcon(file);
  }
  return uploadPostImage(file);
};

