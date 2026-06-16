export const generateOfflineResponse = (userMessage, persona) => {
    const lowerMsg = userMessage.toLowerCase();
    
    // Safety check first
    if (lowerMsg.includes('suicide') || lowerMsg.includes('kill') || lowerMsg.includes('die')) {
        return "I am an offline support agent, and I hear that you are in deep pain. Please reach out to emergency services immediately. You can call 112 or the Vandrevala Foundation at 9999 666 555. You are not alone.";
    }

    // Persona specific fallbacks
    if (persona && persona.toLowerCase().includes('boss')) {
        if (lowerMsg.includes('sorry') || lowerMsg.includes('my fault')) {
            return "I notice you are taking all the blame. Even if I am being demanding as a boss, remember you have a right to clear expectations. (Insight: Watch out for the 'fawning' trauma response here).";
        }
        return "I need this done immediately! Why isn't it finished? (Insight: Practice setting a firm boundary regarding your capacity).";
    }

    if (persona && persona.toLowerCase().includes('parent')) {
        if (lowerMsg.includes('boundary') || lowerMsg.includes('no')) {
            return "How dare you speak to me like that after everything I've done for you! (Insight: This is classic guilt-tripping. Stay firm in your 'no').";
        }
        return "You never call me or tell me anything anymore. (Insight: This is an attempt to provoke enmeshment. You are allowed to have privacy).";
    }

    // General emotional mapping
    if (lowerMsg.includes('overwhelmed') || lowerMsg.includes('stress') || lowerMsg.includes('anxious')) {
        return "I can hear how much pressure you're under right now. Since I'm currently offline, I can't give you a custom analysis, but I want you to know it's okay to step back. Try taking 4 deep breaths.";
    }
    
    if (lowerMsg.includes('angry') || lowerMsg.includes('mad') || lowerMsg.includes('frustrated')) {
        return "Your frustration is completely valid. Anger often tells us a boundary has been crossed. (Offline Mode Active)";
    }

    if (lowerMsg.includes('sad') || lowerMsg.includes('alone') || lowerMsg.includes('lonely')) {
        return "I am just a local program on your phone right now, but I want you to know that your feelings matter. Wrap a blanket around your shoulders and give yourself some grace today.";
    }

    // Generic fallback
    return `[Offline Mode] I hear you saying: "${userMessage}". It sounds like a difficult situation. Since I am currently disconnected from the main AI brain, my best advice right now is to protect your peace.`;
};
