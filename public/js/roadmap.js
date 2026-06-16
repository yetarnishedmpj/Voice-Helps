async function loadRoadmap() {
    const userId = 1; // Mock
    const container = document.getElementById('roadmap-container');
    const title = document.getElementById('path-title');

    try {
        const response = await fetch(`/api/roadmap/${userId}`);
        const data = await response.json();

        if (data.error) {
            title.innerText = "No roadmap found. Please complete the assessment.";
            return;
        }

        title.innerText = data.title || "Your 4-Week Journey";
        
        let html = '';
        data.weeks.forEach(week => {
            html += `<div class="week-section">
                <h3>Week ${week.week_number}: ${week.theme}</h3>
                <div class="roadmap-grid">`;
            
            week.days.forEach(day => {
                html += `<div class="day-cell">
                    <strong>Day ${day.day}</strong><br>
                    <small>${day.title}</small>
                </div>`;
            });
            
            html += `</div></div><hr style="margin: 2rem 0; border: 0; border-top: 1px solid #eee;">`;
        });
        
        container.innerHTML = html;
    } catch (err) {
        title.innerText = "Failed to load roadmap.";
    }
}

loadRoadmap();
