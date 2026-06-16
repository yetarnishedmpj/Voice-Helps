const groundingExercises = {
    breathing: {
        title: "Box Breathing",
        steps: ["Inhale (4s)", "Hold (4s)", "Exhale (4s)", "Hold (4s)"],
        colors: ["#55efc4", "#81ecec", "#74b9ff", "#a29bfe"]
    },
    sensory: {
        title: "5-4-3-2-1 Grounding",
        steps: [
            "Name 5 things you can SEE",
            "Name 4 things you can TOUCH",
            "Name 3 things you can HEAR",
            "Name 2 things you can SMELL",
            "Name 1 thing you can TASTE"
        ]
    }
};

function launchPanicMode() {
    const overlay = document.createElement('div');
    overlay.id = 'panic-overlay';
    overlay.style = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: radial-gradient(circle, #2d3436 0%, #000 100%);
        z-index: 99999; color: white; display: flex; flex-direction: column;
        align-items: center; justify-content: center; text-align: center;
        padding: 40px; font-family: 'Inter', sans-serif; transition: all 1s;
    `;
    
    overlay.innerHTML = `
        <div id="grounding-content">
            <h1 style="color:#55efc4; font-size: 3rem; margin-bottom: 0;">Breathe.</h1>
            <p style="color:#a0aec0; margin-bottom: 40px;">You are safe. We are here with you.</p>
            <div id="breathing-circle" style="
                width: 200px; height: 200px; border-radius: 50%;
                border: 10px solid #55efc4; margin: 40px auto;
                display: flex; align-items: center; justify-content: center;
                font-size: 1.5rem; transition: all 4s ease-in-out;
            ">Inhale</div>
            <div id="exercise-step" style="font-size:1.8rem; height: 60px;">Focus on the circle.</div>
            <button onclick="closePanicMode()" style="
                background: none; border: 1px solid #555; color: #888;
                margin-top: 60px; padding: 10px 20px; border-radius: 20px; cursor: pointer;
            ">I'm feeling more grounded</button>
        </div>
    `;
    
    document.body.appendChild(overlay);
    startBreathingLogic();
}

function startBreathingLogic() {
    const circle = document.getElementById('breathing-circle');
    const stepEl = document.getElementById('exercise-step');
    const steps = groundingExercises.breathing.steps;
    let i = 0;

    const cycle = () => {
        if (!document.getElementById('panic-overlay')) return;
        
        const step = steps[i % steps.length];
        circle.innerText = step.split(' ')[0];
        stepEl.innerText = step;

        if (step.includes("Inhale")) {
            circle.style.transform = "scale(1.5)";
            circle.style.borderColor = "#55efc4";
        } else if (step.includes("Exhale")) {
            circle.style.transform = "scale(1.0)";
            circle.style.borderColor = "#74b9ff";
        }
        
        i++;
        setTimeout(cycle, 4000);
    };
    cycle();
}

function closePanicMode() {
    const overlay = document.getElementById('panic-overlay');
    overlay.style.opacity = '0';
    setTimeout(() => overlay.remove(), 1000);
}
