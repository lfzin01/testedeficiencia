// ==========================================================================
// SOUNDBRIDGE - RECONHECIMENTO DE FALA
// ==========================================================================

class SpeechRecognitionSystem {
    constructor() {
        this.recognition = null;
        this.isListening = false;
        this.finalTranscript = '';
        this.interimTranscript = '';
        
        // Elementos da interface
        this.startBtn = document.getElementById('start-recognition');
        this.stopBtn = document.getElementById('stop-recognition');
        this.recordingIndicator = document.getElementById('recording-indicator');
        this.speechResult = document.getElementById('speech-result');
        this.avatar = document.getElementById('speech-avatar');
        this.copyBtn = document.getElementById('copy-transcript');
        this.clearBtn = document.getElementById('clear-transcript');
        
        // Configurações
        this.settings = {
            language: 'pt-BR',
            continuous: true,
            interimResults: true,
            maxAlternatives: 1
        };
        
        // Inicializar
        this.init();
    }
    
    init() {
        console.log('🎤 Inicializando reconhecimento de fala...');
        
        // Verificar suporte do navegador
        if (!this.checkBrowserSupport()) {
            this.showError('Seu navegador não suporta reconhecimento de voz. Use Chrome ou Edge.');
            return;
        }
        
        // Configurar reconhecimento
        this.setupRecognition();
        
        // Configurar eventos
        this.setupEventListeners();
        
        // Carregar configurações salvas
        this.loadSettings();
        
        // Atualizar interface
        this.updateUI();
    }
    
    checkBrowserSupport() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        return SpeechRecognition !== undefined;
    }
    
    setupRecognition() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();
        
        // Configurar propriedades
        this.recognition.continuous = this.settings.continuous;
        this.recognition.interimResults = this.settings.interimResults;
        this.recognition.lang = this.settings.language;
        this.recognition.maxAlternatives = this.settings.maxAlternatives;
        
        // Configurar eventos
        this.setupRecognitionEvents();
    }
    
    setupRecognitionEvents() {
        if (!this.recognition) return;
        
        this.recognition.onstart = () => {
            console.log('🎤 Reconhecimento iniciado');
            this.onRecognitionStart();
        };
        
        this.recognition.onresult = (event) => {
            this.processRecognitionResult(event);
        };
        
        this.recognition.onerror = (event) => {
            console.error('❌ Erro no reconhecimento:', event.error);
            this.onRecognitionError(event);
        };
        
        this.recognition.onend = () => {
            console.log('🛑 Reconhecimento finalizado');
            this.onRecognitionEnd();
        };
    }
    
    setupEventListeners() {
        // Botão de iniciar
        if (this.startBtn) {
            this.startBtn.addEventListener('click', () => this.startListening());
        }
        
        // Botão de parar
        if (this.stopBtn) {
            this.stopBtn.addEventListener('click', () => this.stopListening());
        }
        
        // Botão de copiar
        if (this.copyBtn) {
            this.copyBtn.addEventListener('click', () => this.copyTranscript());
        }
        
        // Botão de limpar
        if (this.clearBtn) {
            this.clearBtn.addEventListener('click', () => this.clearTranscript());
        }
        
        // Teclas de atalho
        document.addEventListener('keydown', (e) => {
            // Ctrl+Alt+R para iniciar/parar
            if (e.ctrlKey && e.altKey && e.key === 'r') {
                e.preventDefault();
                if (this.isListening) {
                    this.stopListening();
                } else {
                    this.startListening();
                }
            }
            
            // Ctrl+C para copiar quando focado no resultado
            if (e.ctrlKey && e.key === 'c' && this.speechResult.contains(document.activeElement)) {
                this.copyTranscript();
            }
            
            // Esc para parar
            if (e.key === 'Escape' && this.isListening) {
                this.stopListening();
            }
        });
    }
    
    loadSettings() {
        const savedSettings = localStorage.getItem('speechRecognitionSettings');
        if (savedSettings) {
            try {
                this.settings = { ...this.settings, ...JSON.parse(savedSettings) };
            } catch (error) {
                console.error('Erro ao carregar configurações:', error);
            }
        }
    }
    
    saveSettings() {
        localStorage.setItem('speechRecognitionSettings', JSON.stringify(this.settings));
    }
    
    updateUI() {
        if (this.isListening) {
            if (this.startBtn) this.startBtn.style.display = 'none';
            if (this.stopBtn) this.stopBtn.style.display = 'inline-flex';
            if (this.recordingIndicator) this.recordingIndicator.classList.add('active');
        } else {
            if (this.startBtn) this.startBtn.style.display = 'inline-flex';
            if (this.stopBtn) this.stopBtn.style.display = 'none';
            if (this.recordingIndicator) this.recordingIndicator.classList.remove('active');
        }
    }
    
    // ==========================================================================
    // CONTROLE PRINCIPAL
    // ==========================================================================
    
    async startListening() {
        if (this.isListening) return;
        
        try {
            // Solicitar permissão do microfone
            await this.requestMicrophonePermission();
            
            // Limpar transcrições anteriores
            this.finalTranscript = '';
            this.interimTranscript = '';
            
            // Atualizar interface
            this.isListening = true;
            this.updateUI();
            
            // Iniciar reconhecimento
            this.recognition.start();
            
            // Animar avatar
            this.animateAvatar('listening');
            
            // Mostrar feedback
            this.showMessage('Ouvindo... Fale agora', 'info');
            this.announceToScreenReader('Reconhecimento de fala iniciado');
            
        } catch (error) {
            console.error('Erro ao iniciar reconhecimento:', error);
            this.showError('Não foi possível iniciar o reconhecimento de voz.');
            this.isListening = false;
            this.updateUI();
        }
    }
    
    stopListening() {
        if (!this.isListening) return;
        
        try {
            this.recognition.stop();
            this.isListening = false;
            this.updateUI();
            
            // Parar animação do avatar
            this.animateAvatar('idle');
            
            // Mostrar feedback
            this.showMessage('Reconhecimento parado', 'info');
            this.announceToScreenReader('Reconhecimento de fala parado');
            
        } catch (error) {
            console.error('Erro ao parar reconhecimento:', error);
        }
    }
    
    async requestMicrophonePermission() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            // Liberar stream imediatamente - só precisamos da permissão
            stream.getTracks().forEach(track => track.stop());
            return true;
        } catch (error) {
            console.error('Permissão do microfone negada:', error);
            throw new Error('Permissão do microfone necessária para reconhecimento de voz.');
        }
    }
    
    // ==========================================================================
    // PROCESSAMENTO DE RESULTADOS
    // ==========================================================================
    
    processRecognitionResult(event) {
        this.interimTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            
            if (event.results[i].isFinal) {
                this.finalTranscript += transcript + ' ';
                
                // Processar transcrição final
                this.processFinalTranscript(transcript);
                
            } else {
                this.interimTranscript += transcript;
            }
        }
        
        // Atualizar interface
        this.updateTranscriptDisplay();
    }
    
    processFinalTranscript(transcript) {
        console.log('📝 Transcrição final:', transcript);
        
        // Simular tradução para Libras
        this.simulateLibrasTranslation(transcript);
        
        // Análise básica da fala
        this.analyzeSpeech(transcript);
        
        // Feedback de confirmação
        this.showConfirmation('Texto reconhecido!');
    }
    
    simulateLibrasTranslation(text) {
        // Em uma implementação real, aqui se conectaria a um serviço de tradução
        console.log('🔄 Traduzindo para Libras:', text);
        
        // Animar avatar para simular tradução
        this.animateAvatar('translating');
        
        // Atualizar avatar após tradução
        setTimeout(() => {
            if (this.avatar) {
                this.avatar.innerHTML = '<i class="fas fa-check"></i>';
                this.avatar.style.animation = 'pulse 0.5s 2';
                
                setTimeout(() => {
                    this.avatar.innerHTML = '<i class="fas fa-sign-language"></i>';
                    this.animateAvatar('idle');
                }, 1500);
            }
        }, 1000);
    }
    
    analyzeSpeech(text) {
        // Análise básica do texto
        const analysis = {
            words: text.trim().split(/\s+/).length,
            characters: text.length,
            sentences: text.split(/[.!?]+/).filter(s => s.trim()).length,
            averageWordLength: text.replace(/\s+/g, '').length / text.trim().split(/\s+/).length
        };
        
        console.log('📊 Análise da fala:', analysis);
        
        // Exibir estatísticas se houver elemento
        this.displaySpeechStats(analysis);
    }
    
    displaySpeechStats(stats) {
        const statsElement = document.getElementById('speech-stats');
        if (!statsElement) return;
        
        statsElement.innerHTML = `
            <div class="stats-grid">
                <div class="stat-item">
                    <i class="fas fa-font"></i>
                    <span>${stats.words} palavras</span>
                </div>
                <div class="stat-item">
                    <i class="fas fa-text-width"></i>
                    <span>${stats.characters} caracteres</span>
                </div>
                <div class="stat-item">
                    <i class="fas fa-sentence"></i>
                    <span>${stats.sentences} frases</span>
                </div>
            </div>
        `;
    }
    
    updateTranscriptDisplay() {
        if (!this.speechResult) return;
        
        let html = '';
        
        // Transcrição final
        if (this.finalTranscript) {
            html += `<div class="final-transcript">${this.finalTranscript}</div>`;
        }
        
        // Transcrição provisória
        if (this.interimTranscript) {
            html += `<div class="interim-transcript">${this.interimTranscript}</div>`;
        }
        
        // Mensagem padrão se não houver transcrição
        if (!this.finalTranscript && !this.interimTranscript) {
            html = '<div class="transcript-placeholder">Fale algo para ver a transcrição aqui...</div>';
        }
        
        this.speechResult.innerHTML = html;
        
        // Rolar para o final
        this.speechResult.scrollTop = this.speechResult.scrollHeight;
    }
    
    // ==========================================================================
    // AÇÕES DO USUÁRIO
    // ==========================================================================
    
    copyTranscript() {
        if (!this.finalTranscript.trim()) {
            this.showMessage('Nada para copiar', 'warning');
            return;
        }
        
        navigator.clipboard.writeText(this.finalTranscript)
            .then(() => {
                this.showMessage('Texto copiado para a área de transferência!', 'success');
                this.announceToScreenReader('Texto copiado');
            })
            .catch(err => {
                console.error('Erro ao copiar:', err);
                this.showError('Erro ao copiar texto');
            });
    }
    
    clearTranscript() {
        this.finalTranscript = '';
        this.interimTranscript = '';
        this.updateTranscriptDisplay();
        
        this.showMessage('Transcrição limpa', 'info');
        this.announceToScreenReader('Transcrição limpa');
    }
    
    // ==========================================================================
    // FEEDBACK E ANIMAÇÕES
    // ==========================================================================
    
    onRecognitionStart() {
        // Feedback visual adicional
        if (this.recordingIndicator) {
            this.recordingIndicator.querySelector('span').textContent = 'Gravando... Fale agora';
        }
    }
    
    onRecognitionError(event) {
        this.isListening = false;
        this.updateUI();
        
        const errorMessage = this.getErrorMessage(event.error);
        this.showError(errorMessage);
        this.announceToScreenReader(`Erro: ${errorMessage}`);
    }
    
    onRecognitionEnd() {
        if (this.isListening) {
            // Reconectar automaticamente se ainda estiver ouvindo
            setTimeout(() => {
                if (this.isListening) {
                    this.recognition.start();
                }
            }, 100);
        } else {
            this.animateAvatar('idle');
        }
    }
    
    getErrorMessage(error) {
        const errorMessages = {
            'no-speech': 'Nenhuma fala foi detectada. Verifique se o microfone está funcionando.',
            'audio-capture': 'Não foi possível capturar áudio. Verifique as permissões do microfone.',
            'not-allowed': 'Permissão para usar o microfone foi negada. Por favor, permita o acesso ao microfone.',
            'service-not-allowed': 'Serviço de reconhecimento não permitido.',
            'bad-grammar': 'Erro na gramática do reconhecimento.',
            'language-not-supported': 'Idioma não suportado.',
            'network': 'Erro de rede durante o reconhecimento.',
            'aborted': 'Reconhecimento abortado.'
        };
        
        return errorMessages[error] || `Erro desconhecido: ${error}`;
    }
    
    animateAvatar(state) {
        if (!this.avatar) return;
        
        // Remover todas as classes de animação
        this.avatar.classList.remove('listening', 'translating', 'idle', 'error');
        
        // Adicionar classe baseada no estado
        this.avatar.classList.add(state);
        
        // Configurar animação específica
        switch(state) {
            case 'listening':
                this.avatar.style.animation = 'pulse 1s infinite';
                break;
            case 'translating':
                this.avatar.style.animation = 'bounce 0.5s 3';
                break;
            case 'idle':
                this.avatar.style.animation = 'pulse 2s infinite';
                break;
            case 'error':
                this.avatar.style.animation = 'shake 0.5s';
                break;
        }
    }
    
    showMessage(message, type = 'info') {
        if (window.SoundBridge && window.SoundBridge.showNotification) {
            window.SoundBridge.showNotification(message, type);
        } else {
            console.log(`${type.toUpperCase()}: ${message}`);
        }
    }
    
    showError(message) {
        this.showMessage(message, 'error');
        this.animateAvatar('error');
    }
    
    showConfirmation(message) {
        this.showMessage(message, 'success');
        
        // Efeito visual no avatar
        if (this.avatar) {
            this.avatar.style.transform = 'scale(1.1)';
            setTimeout(() => {
                this.avatar.style.transform = 'scale(1)';
            }, 300);
        }
    }
    
    announceToScreenReader(message) {
        if (window.SoundBridge && window.SoundBridge.announceToScreenReader) {
            window.SoundBridge.announceToScreenReader(message);
        }
    }
    
    // ==========================================================================
    // CONFIGURAÇÕES AVANÇADAS
    // ==========================================================================
    
    changeLanguage(language) {
        this.settings.language = language;
        this.recognition.lang = language;
        this.saveSettings();
        
        this.showMessage(`Idioma alterado para: ${language}`, 'info');
    }
    
    toggleContinuousMode(enabled) {
        this.settings.continuous = enabled;
        this.recognition.continuous = enabled;
        this.saveSettings();
    }
    
    toggleInterimResults(enabled) {
        this.settings.interimResults = enabled;
        this.recognition.interimResults = enabled;
        this.saveSettings();
    }
    
    // ==========================================================================
    // UTILITÁRIOS
    // ==========================================================================
    
    getTranscript() {
        return {
            final: this.finalTranscript,
            interim: this.interimTranscript,
            full: this.finalTranscript + (this.interimTranscript ? ' ' + this.interimTranscript : '')
        };
    }
    
    getWordCount() {
        return this.finalTranscript.trim().split(/\s+/).length;
    }
    
    getCharacterCount() {
        return this.finalTranscript.length;
    }
    
    exportTranscript(format = 'txt') {
        const transcript = this.getTranscript().full.trim();
        
        if (!transcript) {
            this.showMessage('Nada para exportar', 'warning');
            return null;
        }
        
        let content, filename, mimeType;
        
        switch(format) {
            case 'txt':
                content = transcript;
                filename = 'transcricao.txt';
                mimeType = 'text/plain';
                break;
                
            case 'json':
                content = JSON.stringify({
                    transcript: transcript,
                    timestamp: new Date().toISOString(),
                    wordCount: this.getWordCount(),
                    characterCount: this.getCharacterCount()
                }, null, 2);
                filename = 'transcricao.json';
                mimeType = 'application/json';
                break;
                
            case 'html':
                content = `
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <meta charset="UTF-8">
                        <title>Transcrição de Fala</title>
                        <style>
                            body { font-family: Arial, sans-serif; line-height: 1.6; padding: 20px; }
                            .header { background: #0056b3; color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
                            .transcript { background: #f8f9fa; padding: 20px; border-radius: 8px; white-space: pre-wrap; }
                            .stats { background: #e9ecef; padding: 15px; border-radius: 8px; margin-top: 20px; }
                        </style>
                    </head>
                    <body>
                        <div class="header">
                            <h1>Transcrição de Fala</h1>
                            <p>Gerado em ${new Date().toLocaleString()}</p>
                        </div>
                        <div class="transcript">${transcript}</div>
                        <div class="stats">
                            <p><strong>Estatísticas:</strong> ${this.getWordCount()} palavras, ${this.getCharacterCount()} caracteres</p>
                        </div>
                    </body>
                    </html>
                `;
                filename = 'transcricao.html';
                mimeType = 'text/html';
                break;
                
            default:
                return null;
        }
        
        // Criar e baixar arquivo
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showMessage(`Transcrição exportada como ${filename}`, 'success');
        return true;
    }
}

// Inicializar quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    // Adicionar estilos CSS
    const styles = `
        /* Estilos para reconhecimento de fala */
        .transcript-placeholder {
            color: #6c757d;
            font-style: italic;
            padding: 1rem;
            text-align: center;
        }
        
        .final-transcript {
            color: #212529;
            font-size: 1.1rem;
            line-height: 1.6;
            margin-bottom: 1rem;
            padding: 1rem;
            background: #f8f9fa;
            border-radius: 8px;
            border-left: 4px solid #28a745;
            white-space: pre-wrap;
            word-wrap: break-word;
        }
        
        .interim-transcript {
            color: #6c757d;
            font-style: italic;
            font-size: 1rem;
            padding: 0.5rem 1rem;
            background: rgba(255, 193, 7, 0.1);
            border-radius: 4px;
            border-left: 4px solid #ffc107;
            white-space: pre-wrap;
            word-wrap: break-word;
        }
        
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 1rem;
            margin-top: 1rem;
        }
        
        .stat-item {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            padding: 0.75rem;
            background: white;
            border-radius: 8px;
            border: 1px solid #dee2e6;
        }
        
        .stat-item i {
            color: #0056b3;
            font-size: 1.2rem;
        }
        
        /* Animações do avatar */
        .avatar.listening {
            background: linear-gradient(135deg, #28a745, #20c997) !important;
        }
        
        .avatar.translating {
            background: linear-gradient(135deg, #007bff, #6610f2) !important;
        }
        
        .avatar.error {
            background: linear-gradient(135deg, #dc3545, #e83e8c) !important;
        }
        
        @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.05); }
        }
        
        @keyframes bounce {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-10px); }
        }
        
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-5px); }
            75% { transform: translateX(5px); }
        }
    `;
    
    const styleSheet = document.createElement('style');
    styleSheet.textContent = styles;
    document.head.appendChild(styleSheet);
    
    // Inicializar o sistema
    window.speechRecognitionSystem = new SpeechRecognitionSystem();
});