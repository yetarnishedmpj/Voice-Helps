async function loadDashboard() {
    const userId = 1; // Mock
    const display = document.getElementById('module-display');
    
    try {
        const response = await fetch(`/api/roadmap/${userId}`);
        const roadmap = await response.json();

        if (roadmap.error) {
            display.innerHTML = `<h3>Welcome!</h3><p>Please head over to the <strong>Assessment</strong> tab to generate your personalized coping path.</p>`;
            return;
        }

        // Logic to find current day (simplified for boilerplate)
        const currentDay = roadmap.weeks[0].days[0]; 

        display.innerHTML = `
            <span class="tag">${currentDay.type.toUpperCase()}</span>
            <h3>${currentDay.title}</h3>
            <p>${currentDay.content}</p>
            <div style="margin-top: 15px; font-size: 0.9rem; color: #666;">
                Intensity Level: ${'★'.repeat(currentDay.intensity)}${'☆'.repeat(5-currentDay.intensity)}
            </div>
        `;
    } catch (err) {
        display.innerHTML = `<p>Connect to the server to see your personalized tasks.</p>`;
    }
}

async function completeModule() {
    await trackStatus('completed');
    alert("Wonderful work. You're making progress.");
}

async function skipModule() {
    await trackStatus('skipped');
    alert("Rest is part of the work. We've noted that today wasn't the right time.");
}

async function trackStatus(status) {
    try {
        await fetch('/api/track-progress', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: 1, moduleId: "day-1", status })
        });
    } catch (err) {
        console.error("Failed to track progress");
    }
}

async function logMood(mood) {
    const insightEl = document.getElementById('mood-insight');
    insightEl.innerText = "Analyzing your weather...";
    
    try {
        const response = await fetch('/api/mood/log', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: 1, mood, energy: 5 }) // Mock energy
        });
        const data = await response.json();
        insightEl.innerText = data.message;
    } catch (err) {
        insightEl.innerText = "Mood saved.";
    }
}

loadDashboard();
