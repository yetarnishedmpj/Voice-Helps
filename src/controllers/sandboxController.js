const aiService = require('../services/aiService');
const db = require('../config/db');

exports.simulateTurn = async (req, res) => {
    const { persona, userMessage, history } = req.body;
    const prompts = aiService.getSystemPrompts();

    const fullPrompt = `Persona: ${persona}\nConversation History: ${JSON.stringify(history)}\nUser Says: "${userMessage}"`;

    try {
        const result = await aiService.generate(prompts.sandboxSimulator, fullPrompt, true);
        // result is already an object like { response: "..." } because of jsonMode=true
        res.json(result.response ? result : { response: result.message || "No response" });
    } catch (error) {
        res.status(500).json({ error: error.message || "Simulation failed" });
    }
};

exports.getSession = (req, res) => {
    const { userId, persona } = req.params;
    db.get(`SELECT messages FROM sandbox_sessions WHERE user_id = ? AND persona = ? ORDER BY updated_at DESC LIMIT 1`, [userId, persona], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (row) {
            res.json(JSON.parse(row.messages));
        } else {
            res.json([]);
        }
    });
};

exports.saveSession = (req, res) => {
    const { userId, persona, messages } = req.body;
    db.get(`SELECT id FROM sandbox_sessions WHERE user_id = ? AND persona = ? ORDER BY updated_at DESC LIMIT 1`, [userId, persona], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (row) {
            db.run(`UPDATE sandbox_sessions SET messages = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [JSON.stringify(messages), row.id], function(updateErr) {
                if (updateErr) return res.status(500).json({ error: updateErr.message });
                res.json({ success: true });
            });
        } else {
            db.run(`INSERT INTO sandbox_sessions (user_id, persona, messages) VALUES (?, ?, ?)`, [userId, persona, JSON.stringify(messages)], function(insertErr) {
                if (insertErr) return res.status(500).json({ error: insertErr.message });
                res.json({ success: true });
            });
        }
    });
};
