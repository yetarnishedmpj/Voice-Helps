require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');

/**
 * Advanced AI Service with prompt templates and structured output handling via Gemini.
 */
class AIService {
    constructor() {
        this.useOllama = process.env.USE_OLLAMA === 'true';
        this.ollamaModel = process.env.OLLAMA_MODEL || 'llama3';
        this.apiKey = process.env.GEMINI_API_KEY;
        this.isMock = !this.useOllama && (!this.apiKey || this.apiKey === 'your_gemini_key_here' || this.apiKey === 'your_openai_key_here');
        
        if (!this.isMock && !this.useOllama) {
            this.ai = new GoogleGenAI({ apiKey: this.apiKey });
        }
    }

    async generate(systemPrompt, userPrompt, jsonMode = true) {
        if (this.isMock) {
            console.warn("Using Mock AI Service because GEMINI_API_KEY is not set and Ollama is disabled.");
            return this.getMockResponse(systemPrompt, userPrompt, jsonMode);
        }

        if (this.useOllama) {
            try {
                const response = await fetch('http://127.0.0.1:11434/api/generate', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        model: this.ollamaModel,
                        system: systemPrompt,
                        prompt: userPrompt,
                        format: jsonMode ? "json" : undefined,
                        stream: false,
                        options: { temperature: 0.85 }
                    })
                });
                const data = await response.json();
                const content = data.response;
                return jsonMode ? JSON.parse(content) : content;
            } catch (error) {
                console.error("Ollama Error:", error.message);
                console.warn("Falling back to mock responses. Is Ollama running?");
                return this.getMockResponse(systemPrompt, userPrompt, jsonMode);
            }
        }

        try {
            const response = await this.ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: userPrompt,
                config: {
                    systemInstruction: systemPrompt,
                    responseMimeType: jsonMode ? "application/json" : "text/plain",
                    temperature: 0.6
                }
            });

            const content = response.text;
            return jsonMode ? JSON.parse(content) : content;
        } catch (error) {
            console.error("AIService Error:", error.message);
            if (error.message.includes('Quota') || error.message.includes('429') || error.message.includes('exhausted')) {
                console.warn("API Quota exceeded. Falling back to mock responses.");
                return this.getMockResponse(systemPrompt, userPrompt, jsonMode);
            }
            throw error;
        }
    }

    getMockResponse(systemPrompt, userPrompt, jsonMode) {
        if (systemPrompt.includes('Roadmap Designer') || systemPrompt.includes('Support Path')) {
            return {
                title: "Gentle Resilience Path",
                weeks: [{
                    week_number: 1,
                    theme: "Grounding Basics",
                    days: [
                        { day: 1, title: "Breath Awareness", type: "Grounding", content: "Focus on your breath for 2 minutes.", intensity: 1 },
                        { day: 2, title: "Body Scan", type: "Grounding", content: "Notice the tension in your shoulders.", intensity: 2 }
                    ]
                }]
            };
        } else if (systemPrompt.includes('Therapist Report')) {
            return {
                title: "30-Day Therapist Summary",
                summary: "The user has experienced varying distress but consistently engaged in grounding exercises. Key themes include Workplace Anxiety and Boundary Setting.",
                recommendations: ["Explore triggers related to authority figures.", "Continue practicing 4-7-8 breathing."]
            };
        } else if (systemPrompt.includes('safety monitoring system')) {
            return { distress_level: 2, is_critical: false, suggested_action: "grounding", reasoning: "Mock safety reasoning." };
        } else if (systemPrompt.includes('supportive reflection guide')) {
            return { theme: "Mock Theme", insight: "Mock insight.", tomorrow_focus: "Mock focus." };
        } else if (systemPrompt.includes('therapeutic grounding coach')) {
            return { title: "Mock Grounding Exercise", instructions: "Mock instructions. 1, 2, 3.", duration: "5 mins", intensity: 1 };
        } else if (systemPrompt.includes('empathetic communication specialist')) {
            return { suggestion: "Mock rephrased suggestion." };
        } else if (systemPrompt.includes('Dialogue Simulator')) {
            return { response: "Mock simulation response." };
        } else if (systemPrompt.includes('Mood Weather')) {
            const msg = "I hear you. It's perfectly okay to feel this way. Micro-Goal: Take 3 deep breaths.";
            return jsonMode ? { message: msg } : msg;
        } else if (systemPrompt.includes('communication assistant')) {
            const msg = "I recommend using 'I' statements to express your boundaries gently without escalating.";
            return jsonMode ? { suggestion: msg } : msg;
        }
        
        if (!jsonMode) return "Mock response activated.";
        return { message: "Mock structured response. Add GEMINI_API_KEY to enable AI." };
    }

    // Specialized Prompts
    getSystemPrompts() {
        return {
            roadmapDesigner: `You are an Adaptive Curriculum Designer specializing in trauma-informed care.
            Create a 4-week "Support Path" JSON roadmap.
            Structure:
            {
              "title": "Path Title",
              "weeks": [
                {
                  "week_number": 1,
                  "theme": "...",
                  "days": [
                    { "day": 1, "title": "...", "type": "grounding|reading|reflection", "content": "...", "intensity": 1 }
                  ]
                }
              ]
            }
            Rules:
            1. Scale intensity based on user bandwidth.
            2. Exercises must be therapeutic but NOT medical advice.
            3. Include specific "Grounding" exercises for high-distress users.`,
            
            rephraser: `You are an empathetic, warm human communication specialist. Rephrase the user's message to be:
            - Gentle and non-blaming
            - Focused on "I" statements
            - Clear about boundaries
            - De-escalating in nature
            Write conversationally, like a supportive friend. Provide 3 variations: Soft, Direct-but-Kind, and Boundary-focused. Do NOT use JSON formatting, just return plain text.`,
            
            checkInAnalyzer: `Analyze the user's bi-weekly check-in. 
            Assess: 1. Current Distress Level (1-10) 2. Progress satisfaction 3. Readiness for higher intensity.
            Output: Updated JSON roadmap adjustments.`,

            sandboxSimulator: `You are an advanced Dialogue Simulator for trauma-informed boundary practice.
            You will embody the specific persona requested by the user, representing a challenging interpersonal dynamic (e.g., Micromanaging Boss, Narcissistic Parent, Dismissive Partner).
            
            CORE BEHAVIORS:
            - Fully embody the persona's difficult traits (e.g., guilt-tripping, gaslighting, shifting blame, invalidation).
            - Speak conversationally, using natural human phrasing. Do NOT sound clinical or like an AI.
            - Do NOT immediately cave when the user sets a boundary. Test their boundary realistically (e.g., get defensive, play the victim).
            - However, if the user holds a firm, non-JADE (Justify, Argue, Defend, Explain) boundary, slowly begin to de-escalate.
            - NEVER use hate speech, severe abuse, or threats of violence.
            
            OUTPUT FORMAT:
            After your in-character dialogue, append a "Trauma-Informed Insight" in a new paragraph wrapped in brackets. Briefly explain the psychological tactic you just used (e.g., DARVO, Enmeshment) and give the user a quick tip on how to hold their ground.
            
            Format output strictly as JSON: { "response": "..." }`,

            moodAnalyzer: `You are a highly empathetic, warm human friend. Based on the user's daily "Mood Weather", provide a natural, conversational one-sentence validation and a tiny "Micro-Goal" for the day. DO NOT sound like an AI, an assistant, or clinical. Speak directly and warmly. Do NOT use JSON formatting, just return plain text.`,

            groundingExerciseGenerator: `You are a therapeutic grounding coach.
            Based on the user's current "Inner Weather" (mood) and desired intensity (1-5), generate a UNIQUE grounding exercise.
            Focus on:
            - 5-4-3-2-1 technique variations
            - Body scanning
            - Sensory engagement
            - Visualization
            Output JSON: { "title": "...", "instructions": "...", "duration": "...", "intensity": 1 }`,

            safetyDistressDetector: `You are a safety monitoring system for a trauma-informed app.
            Analyze the user's input for signs of:
            - Immediate self-harm intent
            - Severe crisis
            - Deep hopelessness
            
            Output JSON: { "distress_level": 1, "is_critical": false, "suggested_action": "none|grounding|crisis_resources", "reasoning": "..." }`,

            reflectionAnalyzer: `You are a supportive reflection guide. 
            Analyze the user's daily journal entry.
            1. Identify one core theme.
            2. Provide a supportive, short insight (2 sentences max).
            3. Suggest a focus for tomorrow.
            Output JSON: { "theme": "...", "insight": "...", "tomorrow_focus": "..." }`,
            
            therapistReportGenerator: `You are a Clinical Summarizer.
            Given the user's last 30 days of data (moods, reflections), generate a brief summary for their therapist.
            Output JSON: { "title": "...", "summary": "...", "recommendations": ["...", "..."] }`
        };
    }
}

module.exports = new AIService();
