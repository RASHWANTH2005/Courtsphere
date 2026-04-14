import axios from 'axios';

// Creating a separate axios instance for the FastAPI RAG backend
const aiApiClient = axios.create({
    baseURL: 'http://127.0.0.1:8000', // FastAPI Main URL
    headers: {
        'Content-Type': 'application/json',
    },
});

/**
 * Send a query to the AI Chatbot
 * @param {string} description - The typed query/prompt from the user
 * @returns {Promise<string>} - The AI's response text
 */
export const askAIBot = async (description) => {
    try {
        const response = await aiApiClient.post('/ipc/ask', {
            description: description,
        });
        
        // The endpoint typically returns a direct string, but if it returns an object, we gracefully handle it
        if (typeof response.data === 'string') {
            return response.data;
        } else if (response.data && response.data.answer) {
            return response.data.answer; // In case they update it to JSON object
        } else {
            return JSON.stringify(response.data);
        }
    } catch (error) {
        console.error('Error communicating with AI Chatbot:', error);
        throw error;
    }
};
