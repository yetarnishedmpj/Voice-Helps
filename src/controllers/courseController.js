const db = require('../config/db');
const aiService = require('../services/aiService');

exports.generateRoadmap = async (req, res) => {
    const { userId, assessmentData } = req.body;
    const prompts = aiService.getSystemPrompts();

    try {
        const roadmap = await aiService.generate(prompts.roadmapDesigner, JSON.stringify(assessmentData), true);

        db.run(`INSERT INTO support_paths (user_id, roadmap_json) VALUES (?, ?)`, 
            [userId, JSON.stringify(roadmap)], 
            function(err) {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ success: true, roadmapId: this.lastID, roadmap });
            }
        );
    } catch (error) {
        res.status(500).json({ error: "Curriculum generation failed: " + error.message });
    }
};

exports.getLatestRoadmap = (req, res) => {
    const { userId } = req.params;
    db.get(`SELECT * FROM support_paths WHERE user_id = ? AND active = 1 ORDER BY created_at DESC`, [userId], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(404).json({ error: "No roadmap found" });
        res.json(JSON.parse(row.roadmap_json));
    });
};

exports.getCheckInHistory = (req, res) => {
    const { userId } = req.params;
    db.all(`SELECT * FROM check_ins WHERE user_id = ? ORDER BY created_at DESC`, [userId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows.map(r => ({ ...r, data: JSON.parse(r.data) })));
    });
};

// Update course based on bi-weekly check-ins
exports.updateCourse = async (req, res) => {
    const { userId, checkInData } = req.body;

    db.get(`SELECT roadmap_json FROM support_paths WHERE user_id = ? AND active = 1`, [userId], async (err, row) => {
        if (err || !row) return res.status(404).json({ error: "Active roadmap not found." });

        const currentRoadmap = JSON.parse(row.roadmap_json);
        const prompts = aiService.getSystemPrompts();

        try {
            const updatedRoadmap = await aiService.generate(prompts.checkInAnalyzer, 
                `Current Roadmap: ${JSON.stringify(currentRoadmap)}\nCheck-in Data: ${JSON.stringify(checkInData)}`, 
                true
            );

            db.run(`UPDATE support_paths SET roadmap_json = ? WHERE user_id = ? AND active = 1`, 
                [JSON.stringify(updatedRoadmap), userId], 
                (err) => {
                    if (err) throw err;
                    res.json({ success: true, updatedRoadmap });
                }
            );
        } catch (error) {
            res.status(500).json({ error: "Course update failed." });
        }
    });
};

// Track progress (daily module completion or skip)
exports.trackProgress = (req, res) => {
    const { userId, moduleId, status } = req.body; 
    
    db.run(`INSERT INTO module_progress (user_id, module_id, status) VALUES (?, ?, ?)`,
        [userId, moduleId, status],
        (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true });
        }
    );
};
