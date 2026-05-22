document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatMessages = document.getElementById('chat-messages');
    const sendBtn = document.getElementById('send-btn');
    
    // Sidebar elements
    const sidebarDrawer = document.getElementById('sidebar-drawer');
    const sidebarOverlay = document.getElementById('sidebar-overlay');
    const sidebarToggleBtn = document.getElementById('sidebar-toggle-btn');
    const sidebarCloseBtn = document.getElementById('sidebar-close-btn');
    
    // Settings elements
    const clearChatBtn = document.getElementById('clear-chat-btn');
    const settingTheme = document.getElementById('setting-theme');
    const settingLanguage = document.getElementById('setting-language');
    const settingTone = document.getElementById('setting-tone');

    let lastUserMessage = '';

    // ---- Theme Switching Logic ----
    function applyTheme(theme) {
        if (theme === 'terang') {
            document.body.classList.add('light-theme');
        } else {
            document.body.classList.remove('light-theme');
        }
    }

    // Load Settings from LocalStorage
    const savedTheme = localStorage.getItem('techmart_theme') || 'gelap';
    settingTheme.value = savedTheme;
    applyTheme(savedTheme);

    if (localStorage.getItem('techmart_language')) {
        settingLanguage.value = localStorage.getItem('techmart_language');
    }
    if (localStorage.getItem('techmart_tone')) {
        settingTone.value = localStorage.getItem('techmart_tone');
    }

    // Settings Event Listeners
    settingTheme.addEventListener('change', () => {
        const theme = settingTheme.value;
        localStorage.setItem('techmart_theme', theme);
        applyTheme(theme);
    });

    settingLanguage.addEventListener('change', () => {
        localStorage.setItem('techmart_language', settingLanguage.value);
    });

    settingTone.addEventListener('change', () => {
        localStorage.setItem('techmart_tone', settingTone.value);
    });

    // ---- Sidebar Toggle Logic ----
    function openSidebar() {
        sidebarDrawer.classList.add('open');
        sidebarOverlay.classList.add('active');
    }

    function closeSidebar() {
        sidebarDrawer.classList.remove('open');
        sidebarOverlay.classList.remove('active');
    }

    if (sidebarToggleBtn) sidebarToggleBtn.addEventListener('click', openSidebar);
    if (sidebarCloseBtn) sidebarCloseBtn.addEventListener('click', closeSidebar);
    if (sidebarOverlay) sidebarOverlay.addEventListener('click', closeSidebar);

    // ---- Template Buttons Click ----
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.template-btn');
        if (!btn) return;

        const question = btn.getAttribute('data-question');
        if (question) {
            closeSidebar();
            userInput.value = question;
            setTimeout(() => {
                chatForm.dispatchEvent(new Event('submit'));
            }, 150);
        }
    });

    // ---- Settings: Clear Chat ----
    if (clearChatBtn) {
        clearChatBtn.addEventListener('click', () => {
            if (confirm('Apakah Anda yakin ingin membersihkan riwayat obrolan ini?')) {
                chatMessages.innerHTML = '';
                closeSidebar();
                appendWelcomeMessage();
                lastUserMessage = '';
                userInput.focus();
            }
        });
    }

    // ---- Append Welcome Message (No Emojis, No Avatars) ----
    function appendWelcomeMessage() {
        const welcomeText = `Halo, Kak!\n\nSelamat datang di TechMart AI. Saya siap membantu Kakak seputar produk, pesanan, pengiriman, pembayaran, garansi, dan promo elektronik/gadget di TechMart Indonesia!\n\nSilakan tanyakan apa saja, atau ketuk tombol menu di pojok kiri atas untuk melihat daftar template pertanyaan cepat dan pengaturan asisten.`;
        
        const msgDiv = document.createElement('div');
        msgDiv.classList.add('message', 'msg-bot');
        const formatted = formatBotResponse(welcomeText);
        msgDiv.innerHTML = `
            <div class="msg-bubble-wrapper">
                <div class="msg-bubble">
                    <div class="msg-text">${formatted}</div>
                    <div class="msg-actions">
                        <button type="button" class="action-btn copy-btn" title="Salin respons">
                            <i class="fa-regular fa-copy"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        chatMessages.appendChild(msgDiv);
        scrollToBottom();
    }

    // ---- Append Message (No Emojis, No Avatars) ----
    function appendMessage(sender, text) {
        const msgDiv = document.createElement('div');
        msgDiv.classList.add('message');

        if (sender === 'user') {
            msgDiv.classList.add('msg-user');
            msgDiv.innerHTML = `
                <div class="msg-bubble-wrapper">
                    <div class="msg-bubble">${escapeHTML(text)}</div>
                </div>
            `;
            lastUserMessage = text;
        } else {
            msgDiv.classList.add('msg-bot');
            const formatted = formatBotResponse(text);
            msgDiv.innerHTML = `
                <div class="msg-bubble-wrapper">
                    <div class="msg-bubble">
                        <div class="msg-text">${formatted}</div>
                        <div class="msg-actions">
                            <button type="button" class="action-btn copy-btn" title="Salin respons">
                                <i class="fa-regular fa-copy"></i>
                            </button>
                            <button type="button" class="action-btn thumbs-up-btn" title="Bermanfaat">
                                <i class="fa-regular fa-thumbs-up"></i>
                            </button>
                            <button type="button" class="action-btn thumbs-down-btn" title="Kurang membantu">
                                <i class="fa-regular fa-thumbs-down"></i>
                            </button>
                            <button type="button" class="action-btn retry-btn" title="Coba lagi">
                                <i class="fa-solid fa-arrows-rotate"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }

        chatMessages.appendChild(msgDiv);
        scrollToBottom();
    }

    // ---- Chat Bubble Action Events (Copy, Thumbs, Retry) ----
    chatMessages.addEventListener('click', async (e) => {
        const btn = e.target.closest('.action-btn');
        if (!btn) return;

        const bubble = btn.closest('.msg-bubble');
        const textElement = bubble.querySelector('.msg-text');
        
        // 1. Copy Action
        if (btn.classList.contains('copy-btn')) {
            const rawText = textElement ? textElement.innerText || textElement.textContent : bubble.innerText;
            try {
                await navigator.clipboard.writeText(rawText.trim());
                const icon = btn.querySelector('i');
                icon.className = 'fa-solid fa-check';
                icon.style.color = '#22c55e';
                
                setTimeout(() => {
                    icon.className = 'fa-regular fa-copy';
                    icon.style.color = '';
                }, 2000);
            } catch (err) {
                console.error('Gagal menyalin: ', err);
            }
        }
        
        // 2. Thumbs Up/Down Action
        if (btn.classList.contains('thumbs-up-btn') || btn.classList.contains('thumbs-down-btn')) {
            const icon = btn.querySelector('i');
            const isSolid = icon.classList.contains('fa-solid');
            
            const siblingBtn = btn.classList.contains('thumbs-up-btn') 
                ? bubble.querySelector('.thumbs-down-btn') 
                : bubble.querySelector('.thumbs-up-btn');
                
            if (siblingBtn) {
                const sibIcon = siblingBtn.querySelector('i');
                sibIcon.className = siblingBtn.classList.contains('thumbs-up-btn')
                    ? 'fa-regular fa-thumbs-up'
                    : 'fa-regular fa-thumbs-down';
            }
            
            if (isSolid) {
                icon.className = btn.classList.contains('thumbs-up-btn') ? 'fa-regular fa-thumbs-up' : 'fa-regular fa-thumbs-down';
            } else {
                icon.className = btn.classList.contains('thumbs-up-btn') ? 'fa-solid fa-thumbs-up' : 'fa-solid fa-thumbs-down';
            }
        }

        // 3. Retry Action
        if (btn.classList.contains('retry-btn')) {
            if (lastUserMessage) {
                userInput.value = lastUserMessage;
                chatForm.dispatchEvent(new Event('submit'));
            }
        }
    });

    // ---- Typing Indicator (No Avatars) ----
    function showTyping() {
        const el = document.createElement('div');
        el.classList.add('typing-indicator');
        el.id = 'typing-indicator';
        el.innerHTML = `
            <div class="typing-dots">
                <span></span><span></span><span></span>
            </div>
        `;
        chatMessages.appendChild(el);
        scrollToBottom();
    }

    function hideTyping() {
        const el = document.getElementById('typing-indicator');
        if (el) el.remove();
    }

    // ---- Scroll Helper ----
    function scrollToBottom() {
        requestAnimationFrame(() => {
            chatMessages.scrollTop = chatMessages.scrollHeight;
        });
    }

    // ---- Utilities ----
    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    function formatBotResponse(text) {
        let html = escapeHTML(text);

        // Bold: **text**
        html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

        // Italic: *text* (but not already bolded)
        html = html.replace(/(?<!\*)\*(?!\*)(.*?)(?<!\*)\*(?!\*)/g, '<em>$1</em>');

        // Bullet lists
        html = html.replace(/^[\-•]\s+(.+)$/gm, '<li>$1</li>');
        html = html.replace(/(<li>.*<\/li>\n?)+/gs, '<ul>$&</ul>');

        // Numbered lists
        html = html.replace(/^\d+\.\s+(.+)$/gm, '<li>$1</li>');

        // Line breaks
        html = html.replace(/\n/g, '<br>');

        // Clean up double <br> inside lists
        html = html.replace(/<br><\/ul>/g, '</ul>');
        html = html.replace(/<ul><br>/g, '<ul>');
        html = html.replace(/<\/li><br><li>/g, '</li><li>');

        return html;
    }

    // ---- Form Submit Event ----
    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const message = userInput.value.trim();
        if (!message) return;

        appendMessage('user', message);
        userInput.value = '';
        sendBtn.disabled = true;

        showTyping();

        // Get settings parameters
        const language = settingLanguage.value;
        const tone = settingTone.value;

        try {
            const response = await fetch('/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message, language, tone })
            });

            const data = await response.json();
            hideTyping();

            if (response.ok) {
                appendMessage('bot', data.response);
            } else {
                appendMessage('bot', `Maaf, terjadi kesalahan: ${data.error || 'Terjadi kesalahan pada server.'}`);
            }
        } catch (err) {
            console.error('Fetch error:', err);
            hideTyping();
            appendMessage('bot', 'Maaf, tidak dapat terhubung ke server. Pastikan server sedang berjalan.');
        } finally {
            sendBtn.disabled = false;
            userInput.focus();
        }
    });

    // Enter to send, Shift+Enter for newline
    userInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            chatForm.dispatchEvent(new Event('submit'));
        }
    });

    // Init welcome message on load
    appendWelcomeMessage();
    userInput.focus();
});
