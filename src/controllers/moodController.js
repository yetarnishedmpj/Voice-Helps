const db = require('../config/db');
const aiService = require('../services/aiService');

exports.logMood = async (req, res) => {
    const { userId, mood, energy } = req.body;
    const prompts = aiService.getSystemPrompts();

    try {
        const analysis = await aiService.generate(
            prompts.moodAnalyzer, 
            `User feels ${mood} with energy level ${energy}/10`, 
            false
        );

        db.run(`INSERT INTO mood_logs (user_id, mood, energy) VALUES (?, ?, ?)`, 
            [userId, mood, energy], 
            function(err) {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ success: true, message: analysis });
            }
        );
    } catch (error) {
        res.status(500).json({ error: "Mood logging failed" });
    }
};

exports.analyzeReflection = async (req, res) => {
    const { text } = req.body;
    const prompts = aiService.getSystemPrompts();

    try {
        const analysis = await aiService.generate(
            prompts.reflectionAnalyzer,
            `User Reflection: "${text}"`,
            true
        );
        res.json(analysis);
    } catch (error) {
        res.status(500).json({ error: "Reflection analysis failed" });
    }
};

exports.getMoodHistory = (req, res) => {
    const { userId } = req.params;
    db.all(`SELECT * FROM mood_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT 14`, [userId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};
