// Charger les messages existants
async function loadMessages() {
    const res = await fetch('/api/messages');
    if (res.status === 401) {
        window.location.href = '/';
        return;
    }
    const messages = await res.json();
    const chatBox = document.getElementById('chatBox');
    chatBox.innerHTML = '';
    messages.forEach(msg => {
        const div = document.createElement('div');
        div.className = `message ${msg.sender}`;
        div.innerHTML = `${msg.message}<div class="timestamp">${new Date(msg.created_at).toLocaleTimeString()}</div>`;
        chatBox.appendChild(div);
    });
    chatBox.scrollTop = chatBox.scrollHeight;
}

// Envoyer un message
document.getElementById('sendBtn').addEventListener('click', async () => {
    const input = document.getElementById('messageInput');
    const message = input.value.trim();
    if (!message) return;

    // Ajouter le message de l'agent immédiatement pour meilleure UX
    const chatBox = document.getElementById('chatBox');
    const agentDiv = document.createElement('div');
    agentDiv.className = 'message agent';
    agentDiv.innerHTML = `${message}<div class="timestamp">${new Date().toLocaleTimeString()}</div>`;
    chatBox.appendChild(agentDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
    input.value = '';

    // Envoyer au serveur
    const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message })
    });

    if (res.ok) {
        const data = await res.json();
        // Ajouter la réponse du bot
        const botDiv = document.createElement('div');
        botDiv.className = 'message bot';
        botDiv.innerHTML = `${data.bot}<div class="timestamp">${new Date().toLocaleTimeString()}</div>`;
        chatBox.appendChild(botDiv);
        chatBox.scrollTop = chatBox.scrollHeight;
    } else if (res.status === 401) {
        window.location.href = '/';
    }
});

// Déconnexion
document.getElementById('logout').addEventListener('click', async () => {
    await fetch('/logout', { method: 'POST' });
    window.location.href = '/';
});

// Charger les messages au démarrage
loadMessages();