const { summarizePost } = require('../services/aiService');

/**
 * @desc    Summarize a post using AI
 * @route   POST /api/ai/summarize
 * @access  Private
 */
const summarizePostController = async (req, res) => {
  try {
    const { title, content } = req.body;

    // Validation
    if (!title || typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ message: 'Title is required and must be a non-empty string' });
    }

    if (!content || typeof content !== 'string' || content.trim() === '') {
      return res.status(400).json({ message: 'Content is required and must be a non-empty string' });
    }

    // Check combined length (approximately 8000 characters)
    const combinedLength = title.length + content.length;
    if (combinedLength > 8000) {
      return res.status(400).json({ 
        message: 'Post content too long. Maximum 8000 characters allowed.' 
      });
    }

    // Generate summary
    const summary = await summarizePost(title.trim(), content.trim());

    res.status(200).json({ summary });
  } catch (error) {
    console.error('Error in summarizePostController:', error);
    
    // Handle specific errors
    if (error.message?.includes('API key')) {
      return res.status(500).json({ message: 'AI service configuration error' });
    }
    if (error.message?.includes('quota')) {
      return res.status(429).json({ message: 'AI service quota exceeded. Please try again later.' });
    }
    if (error.message?.includes('safety')) {
      return res.status(400).json({ message: 'Content cannot be summarized due to safety filters' });
    }
    
    res.status(500).json({ 
      message: error.message || 'Failed to generate summary. Please try again.' 
    });
  }
};

module.exports = {
  summarizePostController,
};


