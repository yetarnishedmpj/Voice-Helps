const aiService = require('../services/aiService');

exports.generateTherapistReport = async (req, res) => {
    try {
        const { userId } = req.params;
        
        // In a real app, we'd fetch the last 30 days of mood/journal entries from the DB
        // For now, we mock the collected data
        const collectedData = `User 1: Logged 15 moods. Mostly 'Foggy' or 'Cloudy'. 5 reflection entries touching on boundary issues at work. Used grounding exercises 4 times.`;

        const report = await aiService.generate(
            aiService.getSystemPrompts().therapistReportGenerator,
            `Generate a therapist report for this data: ${collectedData}`
        );

        res.json(report);
    } catch (error) {
        res.status(500).json({ error: 'Failed to generate report' });
    }
};
