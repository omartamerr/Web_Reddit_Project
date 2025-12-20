import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import CreateCommunityStep1 from '../components/community/CreateCommunityStep1';
import CreateCommunityStep2 from '../components/community/CreateCommunityStep2';
import CreateCommunityStep3 from '../components/community/CreateCommunityStep3';
import CreateCommunityStep4 from '../components/community/CreateCommunityStep4';
import { communitiesAPI } from '../services/api';
import { uploadCommunityBanner, uploadCommunityIcon } from '../services/uploadAPI';
import './CreateCommunityPage.css';

const CreateCommunityPage = () => {
  const navigate = useNavigate();
  const { user, isLoading } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    topics: [],
    privacy: 'public', // 'public' or 'restricted'
    name: '',
    description: '',
    banner: null,
    icon: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Redirect if not logged in (only after auth has finished loading)
  React.useEffect(() => {
    if (!isLoading && !user) {
      navigate('/login');
    }
  }, [user, isLoading, navigate]);

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="create-community-backdrop">
        <div className="create-community-modal" style={{ minHeight: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div>Loading...</div>
        </div>
      </div>
    );
  }

  // Don't render if not logged in (will redirect)
  if (!user) {
    return null;
  }

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
      setError(null);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setError(null);
    } else {
      navigate(-1); // Go back to previous page
    }
  };

  const handleClose = () => {
    navigate(-1);
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError(null);

      // Validate required fields
      if (!formData.name.trim()) {
        setError('Community name is required');
        setCurrentStep(3);
        return;
      }
      if (!formData.description.trim()) {
        setError('Description is required');
        setCurrentStep(3);
        return;
      }

      // Upload images to Cloudinary if provided
      let bannerData = null;
      let iconData = null;

      if (formData.banner) {
        console.log('Uploading banner to Cloudinary...', formData.banner);
        try {
          const bannerResponse = await uploadCommunityBanner(formData.banner);
          console.log('Banner upload response:', bannerResponse);
          bannerData = {
            url: bannerResponse.url,
            publicId: bannerResponse.publicId,
          };
          console.log('Banner data to send:', bannerData);
        } catch (err) {
          console.error('Error uploading banner:', err);
          setError('Failed to upload banner image. Please try again.');
          setLoading(false);
          return;
        }
      }

      if (formData.icon) {
        console.log('Uploading icon to Cloudinary...', formData.icon);
        try {
          const iconResponse = await uploadCommunityIcon(formData.icon);
          console.log('Icon upload response:', iconResponse);
          iconData = {
            url: iconResponse.url,
            publicId: iconResponse.publicId,
          };
          console.log('Icon data to send:', iconData);
        } catch (err) {
          console.error('Error uploading icon:', err);
          setError('Failed to upload icon image. Please try again.');
          setLoading(false);
          return;
        }
      }

      // Create community with Cloudinary image objects
      const communityData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        restricted: formData.privacy === 'restricted',
        banner: bannerData,
        icon: iconData,
      };

      console.log('Creating community with data:', communityData);
      const response = await communitiesAPI.create(communityData);
      console.log('Community created response:', response.data);

      if (response.data) {
        // Navigate to the new community
        navigate(`/r/${formData.name.trim()}`);
      }
    } catch (err) {
      console.error('Error creating community:', err);
      if (err.response?.data?.message) {
        setError(err.response.data.message);
        // If it's a name conflict, go back to step 3
        if (err.response.data.message.includes('already exists') || 
            err.response.data.message.includes('taken')) {
          setCurrentStep(3);
        }
      } else {
        setError('Failed to create community. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const updateFormData = (updates) => {
    setFormData(prev => ({ ...prev, ...updates }));
  };

  return (
    <div className="create-community-backdrop" onClick={handleClose}>
      <div className="create-community-modal" onClick={(e) => e.stopPropagation()}>
        <button className="close-modal-button" onClick={handleClose}>×</button>
        
        {currentStep === 1 && (
          <CreateCommunityStep1
            selectedTopics={formData.topics}
            onTopicsChange={(topics) => updateFormData({ topics })}
            onNext={handleNext}
            onBack={handleBack}
          />
        )}

        {currentStep === 2 && (
          <CreateCommunityStep2
            privacy={formData.privacy}
            onPrivacyChange={(privacy) => updateFormData({ privacy })}
            onNext={handleNext}
            onBack={handleBack}
          />
        )}

        {currentStep === 3 && (
          <CreateCommunityStep3
            name={formData.name}
            description={formData.description}
            onNameChange={(name) => updateFormData({ name })}
            onDescriptionChange={(description) => updateFormData({ description })}
            onNext={handleNext}
            onBack={handleBack}
            error={error}
          />
        )}

        {currentStep === 4 && (
          <CreateCommunityStep4
            banner={formData.banner}
            icon={formData.icon}
            onBannerChange={(banner) => updateFormData({ banner })}
            onIconChange={(icon) => updateFormData({ icon })}
            onBack={handleBack}
            onSubmit={handleSubmit}
            loading={loading}
            error={error}
          />
        )}
      </div>
    </div>
  );
};

export default CreateCommunityPage;

