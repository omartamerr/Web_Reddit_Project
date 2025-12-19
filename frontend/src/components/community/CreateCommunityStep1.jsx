import React, { useState } from 'react';
import './CreateCommunityStep1.css';

const TOPICS = [
  {
    category: 'Anime & Cosplay',
    emoji: '🎌',
    topics: ['Anime & Manga', 'Cosplay']
  },
  {
    category: 'Art',
    emoji: '🎨',
    topics: ['Performing Arts', 'Architecture', 'Design', 'Art', 'Filmmaking', 'Digital Art', 'Photography']
  },
  {
    category: 'Business & Finance',
    emoji: '📊',
    topics: ['Personal Finance', 'Crypto', 'Economics', 'Business News & Discussion', 'Deals & Marketplace', 'Startups & Entrepreneurship', 'Real Estate', 'Stocks & Investing']
  },
  {
    category: 'Collectibles & Other Hobbies',
    emoji: '✨',
    topics: ['Model Building', 'Collectibles', 'Other Hobbies', 'Toys']
  },
  {
    category: 'Education & Career',
    emoji: '📚',
    topics: ['Studying & Education', 'Career']
  },
  {
    category: 'Fashion & Beauty',
    emoji: '💎',
    topics: ['Nails', 'Hair', 'Makeup', 'Fashion', 'Accessories & Jewelry', 'Beauty & Grooming', 'Weddings', 'Tattoos & Piercings', 'Skincare', 'Watches', 'Streetwear & Sneakers']
  },
  {
    category: 'Food & Drinks',
    emoji: '🍔',
    topics: ['Food & Recipes', 'Food industry & Restaurants', 'Non-Alcoholic Beverages', 'Baking & Desserts', 'Alcoholic Beverages', 'Barbecues & Grilling', 'Vegetarian & Vegan Food']
  },
  {
    category: 'Games',
    emoji: '🎮',
    topics: ['Other Games', 'Gaming Consoles & Gear', 'Esports', 'Adventure Games', 'Gaming News & Discussion', 'Action Games', 'Strategy Games', 'Simulation Games', 'Role-Playing Games', 'Sports & Racing Games', 'Tabletop Games', 'Mobile Games']
  },
  {
    category: 'Health',
    emoji: '❤️',
    topics: ['Addiction Support', 'Pregnancy', 'Medical Health', 'Trauma Support', 'Mental Health']
  },
  {
    category: 'Home & Garden',
    emoji: '🏠',
    topics: ['Home Inspiration & Decor', 'House Plants', 'DIY & Crafts', 'Gardening & Farming', 'Sustainable Living', 'Home Improvement']
  },
  {
    category: 'Humanities & Law',
    emoji: '📜',
    topics: ['Ethics & Philosophy', 'Law', 'History', 'Languages']
  }
];

const CreateCommunityStep1 = ({ selectedTopics, onTopicsChange, onNext, onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const handleTopicToggle = (topic) => {
    if (selectedTopics.includes(topic)) {
      onTopicsChange(selectedTopics.filter(t => t !== topic));
    } else if (selectedTopics.length < 3) {
      onTopicsChange([...selectedTopics, topic]);
    }
  };

  const handleRemoveTopic = (topic) => {
    onTopicsChange(selectedTopics.filter(t => t !== topic));
  };

  const filteredCategories = TOPICS.map(category => ({
    ...category,
    topics: category.topics.filter(topic =>
      topic.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })).filter(category => category.topics.length > 0);

  const canProceed = selectedTopics.length > 0;

  return (
    <div className="create-community-step">
      <div className="step-header">
        <h2 className="step-title">Add topics</h2>
        <p className="step-description">
          Add up to 3 topics to help interested redditors find your community.
        </p>
      </div>

      <div className="step-content">
        <div className="search-bar-container">
          <div className="search-icon">🔍</div>
          <input
            type="text"
            placeholder="Filter topics"
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {selectedTopics.length > 0 && (
          <div className="selected-topics">
            <div className="topics-counter">Topics {selectedTopics.length}/3</div>
            <div className="selected-topics-list">
              {selectedTopics.map((topic) => (
                <div key={topic} className="selected-topic-tag">
                  <span>{topic}</span>
                  <button
                    className="remove-topic-button"
                    onClick={() => handleRemoveTopic(topic)}
                    aria-label={`Remove ${topic}`}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {selectedTopics.length === 0 && (
          <div className="topics-counter">Topics 0/3</div>
        )}

        <div className="topics-list">
          {filteredCategories.map((category) => (
            <div key={category.category} className="topic-category">
              <div className="category-header">
                <span className="category-emoji">{category.emoji}</span>
                <span className="category-name">{category.category}</span>
              </div>
              <div className="category-topics">
                {category.topics.map((topic) => {
                  const isSelected = selectedTopics.includes(topic);
                  return (
                    <button
                      key={topic}
                      className={`topic-button ${isSelected ? 'selected' : ''}`}
                      onClick={() => handleTopicToggle(topic)}
                      disabled={!isSelected && selectedTopics.length >= 3}
                    >
                      {topic}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="step-footer">
        <div className="step-indicators">
          <span className="step-dot active"></span>
          <span className="step-dot"></span>
          <span className="step-dot"></span>
          <span className="step-dot"></span>
        </div>
        <div className="step-actions">
          <button className="back-button" onClick={onBack}>
            Cancel
          </button>
          <button
            className={`next-button ${canProceed ? 'enabled' : 'disabled'}`}
            onClick={canProceed ? onNext : undefined}
            disabled={!canProceed}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateCommunityStep1;

