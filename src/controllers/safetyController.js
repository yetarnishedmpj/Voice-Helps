const aiService = require('../services/aiService');

exports.checkDistress = async (req, res) => {
    const { text } = req.body;
    const prompts = aiService.getSystemPrompts();

    try {
        const analysis = await aiService.generate(
            prompts.safetyDistressDetector,
            `Analyze this text: "${text}"`,
            true
        );
        res.json(analysis);
    } catch (error) {
        res.status(500).json({ error: "Safety check failed" });
    }
};

exports.generateGrounding = async (req, res) => {
    const { mood, intensity } = req.body;
    const prompts = aiService.getSystemPrompts();

    try {
        const exercise = await aiService.generate(
            prompts.groundingExerciseGenerator,
            `Mood: ${mood}, Intensity Level: ${intensity}`,
            true
        );
        res.json(exercise);
    } catch (error) {
        res.status(500).json({ error: "Grounding generation failed" });
    }
};
