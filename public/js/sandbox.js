let history = [];
let persona = "";

function startSimulation() {
    persona = document.getElementById('persona-select').value;
    document.getElementById('setup-area').style.display = 'none';
    document.getElementById('chat-area').style.display = 'block';
    
    addMessage("System", `Simulation started. You are talking to: ${persona}. How would you like to open the conversation?`, 'system');
}

async function sendMessage() {
    const input = document.getElementById('user-input');
    const msg = input.value;
    if (!msg) return;

    addMessage("You", msg, 'user');
    input.value = '';
    
    try {
        const response = await fetch('/api/sandbox/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ persona, userMessage: msg, history })
        });

        const data = await response.json();
        addMessage("Simulation", data.response, 'bot');
        history.push({ user: msg, bot: data.response });
    } catch (err) {
        addMessage("System", "Failed to connect to simulation.", 'error');
    }
}

function addMessage(sender, text, type) {
    const historyEl = document.getElementById('chat-history');
    const div = document.createElement('div');
    div.className = `message ${type}`;
    div.style = `margin-bottom: 15px; padding: 12px; border-radius: 10px; ${getStyle(type)}`;
    div.innerHTML = `<strong>${sender}:</strong> <p style="margin: 5px 0;">${text}</p>`;
    historyEl.appendChild(div);
    historyEl.scrollTop = historyEl.scrollHeight;
}

function getStyle(type) {
    switch(type) {
        case 'user': return 'background: #e1f5fe; align-self: flex-end; margin-left: 20%;';
        case 'bot': return 'background: #f1f8e9; margin-right: 20%; border-left: 4px solid #8bc34a;';
        case 'system': return 'background: #fff3e0; text-align: center; font-style: italic;';
        case 'error': return 'background: #ffebee; color: #c62828;';
        default: return '';
    }
}
