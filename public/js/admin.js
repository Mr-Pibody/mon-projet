// Vérifier si on est sur dashboard ou conversation
if (window.location.pathname.includes('admin-dashboard.html')) {
    // Charger la liste des agents avec leurs infos
    fetch('/admin/api/agents')
        .then(res => {
            if (res.status === 401) window.location.href = '/admin/login';
            return res.json();
        })
        .then(agents => {
            const list = document.getElementById('agentList');
            agents.forEach(agent => {
                const li = document.createElement('li');
                li.textContent = `${agent.matricule} - ${agent.prenom} ${agent.nom}`;
                li.addEventListener('click', () => {
                    window.location.href = `/admin-conversation.html?matricule=${agent.matricule}`;
                });
                list.appendChild(li);
            });
        });

    document.getElementById('logout').addEventListener('click', async () => {
        await fetch('/admin/logout', { method: 'POST' });
        window.location.href = '/admin/login';
    });
}

if (window.location.pathname.includes('admin-conversation.html')) {
    const params = new URLSearchParams(window.location.search);
    const matricule = params.get('matricule');
    if (!matricule) {
        window.location.href = '/admin-dashboard.html';
    }
    document.getElementById('matriculeSpan').textContent = matricule;

    // Récupérer les infos de l'agent (sans afficher le PDF)
    fetch(`/admin/api/agent/${matricule}`)
        .then(res => res.json())
        .then(agent => {
            if (agent) {
                const infoDiv = document.getElementById('agentInfo');
                if (infoDiv) {
                    // Afficher uniquement le matricule et le nom/prénom, sans le lien PDF
                    infoDiv.innerHTML = `Matricule: ${agent.matricule} - ${agent.prenom} ${agent.nom}`;
                }
            }
        });

    // Charger les messages
    fetch(`/admin/api/conversation/${matricule}`)
        .then(res => {
            if (res.status === 401) window.location.href = '/admin/login';
            return res.json();
        })
        .then(messages => {
            const chatBox = document.getElementById('chatBox');
            messages.forEach(msg => {
                const div = document.createElement('div');
                div.className = `message ${msg.sender}`;
                div.innerHTML = `${msg.message}<div class="timestamp">${new Date(msg.created_at).toLocaleTimeString()}</div>`;
                chatBox.appendChild(div);
            });
            chatBox.scrollTop = chatBox.scrollHeight;
        });
}