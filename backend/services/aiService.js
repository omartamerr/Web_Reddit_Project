const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini AI
// Note: For SDK 0.24.1+, try these models in order:
// 1. gemini-pro (most stable, original model)
// 2. gemini-1.5-flash (faster, newer)
// 3. gemini-1.5-pro (more capable, newer)
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Get model name from env or use default
const getModel = () => {
  // Try gemini-pro first (most compatible), fallback to gemini-1.5-flash if specified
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
    // Validate inputs
    if (!title || !content) {
      throw new Error('Title and content are required');
    }

    // Combine title and content
    const combinedText = `Title: ${title}\n\nContent:\n${content}`;

    // Check combined length (approximately 8000 characters max)
    if (combinedText.length > 8000) {
      throw new Error('Post content too long. Maximum 8000 characters allowed.');
    }

    // Create the prompt
    const prompt = `Summarize the following Reddit post in 3–5 bullet points.
Focus only on the main ideas.
Do not add new information.
Do not include opinions.

${combinedText}`;

    // Generate content - get fresh model instance to ensure latest config
    const model = getModel();
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const summary = response.text();

    return summary;
  } catch (error) {
    console.error('Error generating summary with Gemini:', error);
    console.error('Full error details:', JSON.stringify(error, null, 2));
    
    const errorMessage = error.message || error.toString() || 'Unknown error';
    const modelName = process.env.GEMINI_MODEL || 'gemini-pro';
    
    // Handle specific Gemini API errors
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
      throw new Error(`Model "${modelName}" not found. Please try one of these in your .env:\n- GEMINI_MODEL=gemini-pro\n- GEMINI_MODEL=gemini-1.5-flash\n- GEMINI_MODEL=gemini-1.5-pro\n\nMake sure your API key has access to the model you choose.`);
    }
    
    // Return the original error message for debugging
    throw new Error(`Gemini API error: ${errorMessage}`);
  }
};

module.exports = {
  summarizePost,
};

