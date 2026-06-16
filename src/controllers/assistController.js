const aiService = require('../services/aiService');

/**
 * Controller for Feature One: Safe Workspace.
 * Processes real-time text assistance IN-MEMORY only.
 */
exports.assistText = async (req, res) => {
    const { text, directive } = req.body;

    if (!text) {
        return res.status(400).json({ error: "No text provided" });
    }

    // Strict System Prompt for non-judgmental, empathetic assistance
    const systemPrompt = `You are an empathetic, trauma-informed communication assistant. 
    Your goal is to help users communicate effectively while maintaining boundaries and safety.
    
    GUIDELINES:
    1. Be non-judgmental and supportive.
    2. NEVER provide medical diagnoses or professional therapy.
    3. Refuse to generate harmful, abusive, or manipulative content.
    4. Focus on "I" statements and de-escalation.
    5. If the user seems in acute crisis, gently remind them that you are an AI and suggest professional help.

    DIRECTIVE: ${directive}`;

    try {
        // Processing is entirely in-memory. 'text' is not logged to DB.
        const response = await aiService.generate(systemPrompt, `User text: "${text}"`, false);
        
        res.json({ suggestion: response });
    } catch (error) {
        console.error("Assist API Error:", error.message);
        res.status(500).json({ error: "Failed to process text assistance." });
    }
};
