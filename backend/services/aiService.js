// AI service for post summarization using Google Gemini
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini AI client with API key from environment variables
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Get the Gemini model instance (defaults to gemini-pro if not specified)
const getModel = () => {
  const modelName = process.env.GEMINI_MODEL || 'gemini-pro';
  console.log(`[AI Service] Using model: ${modelName}`);
  return genAI.getGenerativeModel({ model: modelName });
};

/**
 * Generate a summary for a Reddit post using Gemini AI
 * @param {string} title - Post title
 * @param {string} content - Post content
 * @returns {Promise<string>} - Summary in bullet points
 */
const summarizePost = async (title, content) => {
  try {
    // Validate required inputs
    if (!title || !content) {
      throw new Error('Title and content are required');
    }

    // Combine title and content for processing
    const combinedText = `Title: ${title}\n\nContent:\n${content}`;

    // Enforce maximum length limit (8000 characters)
    if (combinedText.length > 8000) {
      throw new Error('Post content too long. Maximum 8000 characters allowed.');
    }

    // Construct the prompt for AI summarization
    const prompt = `Summarize the following Reddit post in 3–5 bullet points.
Focus only on the main ideas.
Do not add new information.
Do not include opinions.

${combinedText}`;

    // Generate summary using Gemini AI
    const model = getModel();
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const summary = response.text();

    return summary;
  } catch (error) {
    console.error('Error generating summary with Gemini:', error);
    
    const errorMessage = error.message || error.toString() || 'Unknown error';
    const modelName = process.env.GEMINI_MODEL || 'gemini-pro';
    
    // Handle specific error types with user-friendly messages
    if (errorMessage.includes('API_KEY') || errorMessage.includes('API key') || errorMessage.includes('401')) {
      throw new Error('Invalid Gemini API key. Please check your GEMINI_API_KEY in .env');
    }
    if (errorMessage.includes('QUOTA') || errorMessage.includes('quota') || errorMessage.includes('429')) {
      throw new Error('Gemini API quota exceeded. Please try again later.');
    }
    if (errorMessage.includes('SAFETY') || errorMessage.includes('safety')) {
      throw new Error('Content blocked by safety filters');
    }
    if (errorMessage.includes('404') || errorMessage.includes('not found') || errorMessage.includes('Model not found')) {
      throw new Error(`Model "${modelName}" not found. Please check your GEMINI_MODEL setting in .env`);
    }
    
    // Generic error fallback
    throw new Error(`Gemini API error: ${errorMessage}`);
  }
};

module.exports = {
  summarizePost,
};

