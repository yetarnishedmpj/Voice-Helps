const questionnaireConfig = [
    {
        id: "struggles",
        question: "What are your primary communication struggles?",
        options: ["Setting boundaries", "Expressing needs", "De-escalating conflict", "Managing anxiety before talking"]
    },
    {
        id: "bandwidth",
        question: "How would you describe your emotional bandwidth today?",
        options: ["High - Ready for challenge", "Medium - Balanced", "Low - Need gentle support"]
    },
    {
        id: "preference",
        question: "What type of coping exercises do you prefer?",
        options: ["Guided reading", "Grounding exercises", "Writing prompts", "Breathwork"]
    }
];

let currentStep = 0;
const answers = {};

function renderQuestion() {
    const container = document.getElementById('question-container');
    const q = questionnaireConfig[currentStep];
    
    let html = `<h3>${q.question}</h3>`;
    q.options.forEach(opt => {
        html += `<div>
            <input type="radio" name="q" value="${opt}" id="${opt}">
            <label for="${opt}">${opt}</label>
        </div>`;
    });
    
    container.innerHTML = html;
    updateProgress();

    document.getElementById('prev-btn').style.display = currentStep === 0 ? 'none' : 'inline-block';
    document.getElementById('next-btn').innerText = currentStep === questionnaireConfig.length - 1 ? 'Finish & Generate Roadmap' : 'Next';
}

function updateProgress() {
    const percent = ((currentStep + 1) / questionnaireConfig.length) * 100;
    document.getElementById('progress-bar').style.width = percent + '%';
}

async function nextQuestion() {
    const selected = document.querySelector('input[name="q"]:checked');
    if (!selected) return alert("Please select an option.");

    answers[questionnaireConfig[currentStep].id] = selected.value;

    if (currentStep < questionnaireConfig.length - 1) {
        currentStep++;
        renderQuestion();
    } else {
        await submitAssessment();
    }
}

function prevQuestion() {
    if (currentStep > 0) {
        currentStep--;
        renderQuestion();
    }
}

async function submitAssessment() {
    document.getElementById('question-container').innerHTML = "<p>Generating your personalized roadmap... this may take a moment.</p>";
    document.getElementById('next-btn').disabled = true;

    try {
        const response = await fetch('/api/generate-roadmap', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: 1, assessmentData: answers }) // Mock userId 1
        });

        const data = await response.json();
        if (data.success) {
            alert("Roadmap generated successfully!");
            window.location.href = "index.html";
        } else {
            alert("Error: " + data.error);
        }
    } catch (err) {
        alert("Submission failed.");
    }
}

renderQuestion();
