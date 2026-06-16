const distressWords = ["hopeless", "hurt", "suicide", "die", "worthless", "kill", "end it"];
const draftArea = document.getElementById('draft-area');
const hotlineBanner = document.getElementById('hotline-banner');

draftArea.addEventListener('input', () => {
    const text = draftArea.value.toLowerCase();
    const triggerFound = distressWords.some(word => text.includes(word));
    
    if (triggerFound) {
        hotlineBanner.style.display = 'block';
    } else {
        hotlineBanner.style.display = 'none';
    }
});

async function assist(directive) {
    const text = draftArea.value;
    if (!text) return alert("Please enter some text first.");

    const outputArea = document.getElementById('output-area');
    const suggestionText = document.getElementById('suggestion-text');

    suggestionText.innerText = "Processing...";
    outputArea.style.display = 'block';

    try {
        const response = await fetch('/api/assist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, directive })
        });

        const data = await response.json();
        if (data.suggestion) {
            suggestionText.innerText = data.suggestion;
        } else {
            suggestionText.innerText = "Error: " + (data.error || "Unknown error");
        }
    } catch (err) {
        suggestionText.innerText = "Failed to connect to the server.";
    }
}
