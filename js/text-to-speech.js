// ==========================================================================
// SOUNDBRIDGE - TEXTO PARA VOZ
// ==========================================================================

class TextToSpeechSystem {
    constructor() {
        this.synthesis = window.speechSynthesis;
        this.voices = [];
        this.selectedVoice = null;
        this.isSpeaking = false;
        this.currentUtterance = null;
        
        // Elementos da interface
        this.textInput = document.getElementById('text-input');
        this.textToSpeechBtn = document.getElementById('text-to-speech');
        this.translateToLibrasBtn = document.getElementById('translate-to-libras');
        this.voiceSelect = document.getElementById('voice-select');
        this.previewVoiceBtn = document.getElementById('preview-voice');
        this.avatar = document.getElementById('text-avatar');
        
        // Configurações
        this.settings = {
            rate: 1.0,
            pitch: 1.0,
            volume: 1.0,
            language: 'pt-BR',
            autoplay: false
        };
        
        // Inicializar
        this.init();
    }
    
    init() {
        console.log('🔊 Inicializando texto para voz...');
        
        // Verificar suporte do navegador
        if (!this.checkBrowserSupport()) {
            this.showError('Seu navegador não suporte síntese de voz.');
            return;
        }
        
        // Carregar vozes
        this.loadVoices();
        
        // Configurar eventos
        this.setupEventListeners();
        
        // Carregar configurações salvas
        this.loadSettings();
        
        // Atualizar interface
        this.updateUI();
    }
    
    checkBrowserSupport() {
        return 'speechSynthesis' in window;
    }
    
    async loadVoices() {
        // Carregar vozes disponíveis
        const loadVoices = () => {
            this.voices = this.synthesis.getVoices();
            this.populateVoiceSelect();
            
            // Selecionar voz padrão em português
            this.selectDefaultVoice();
        };
        
        // Alguns navegadores carregam vozes assincronamente
        if (this.synthesis.onvoiceschanged !== undefined) {
            this.synthesis.onvoiceschanged = loadVoices;
        }
        
        // Carregar imediatamente se já disponível
        if (this.synthesis.getVoices().length > 0) {
            loadVoices();
        }
    }
    
    populateVoiceSelect() {
        if (!this.voiceSelect) return;
        
        // Limpar opções
        this.voiceSelect.innerHTML = '<option value="">Carregando vozes...</option>';
        
        if (this.voices.length === 0) {
            this.voiceSelect.innerHTML = '<option value="">Nenhuma voz disponível</option>';
            return;
        }
        
        // Filtrar vozes em português
        const portugueseVoices = this.voices.filter(voice => 
            voice.lang.includes('pt') || voice.lang.includes('PT')
        );
        
        // Adicionar todas as vozes ou apenas português
        const voicesToShow = portugueseVoices.length > 0 ? portugueseVoices : this.voices;
        
        // Popular select
        voicesToShow.forEach(voice => {
            const option = document.createElement('option');
            option.value = voice.name;
            option.textContent = `${voice.name} (${voice.lang})`;
            this.voiceSelect.appendChild(option);
        });
        
        // Selecionar primeira voz
        if (voicesToShow.length > 0) {
            this.selectedVoice = voicesToShow[0];
            this.voiceSelect.value = voicesToShow[0].name;
        }
    }
    
    selectDefaultVoice() {
        // Tentar encontrar voz em português do Brasil
        const brazilianVoice = this.voices.find(voice => 
            voice.lang === 'pt-BR' || voice.lang === 'pt_BR'
        );
        
        if (brazilianVoice) {
            this.selectedVoice = brazilianVoice;
            if (this.voiceSelect) {
                this.voiceSelect.value = brazilianVoice.name;
            }
            return;
        }
        
        // Fallback para qualquer voz em português
        const portugueseVoice = this.voices.find(voice => 
            voice.lang.includes('pt') || voice.lang.includes('PT')
        );
        
        if (portugueseVoice) {
            this.selectedVoice = portugueseVoice;
            if (this.voiceSelect) {
                this.voiceSelect.value = portugueseVoice.name;
            }
            return;
        }
        
        // Fallback para primeira voz disponível
        if (this.voices.length > 0) {
            this.selectedVoice = this.voices[0];
            if (this.voiceSelect) {
                this.voiceSelect.value = this.voices[0].name;
            }
        }
    }
    
    setupEventListeners() {
        // Botão de converter para voz
        if (this.textToSpeechBtn) {
            this.textToSpeechBtn.addEventListener('click', () => this.speak());
        }
        
        // Botão de traduzir para Libras
        if (this.translateToLibrasBtn) {
            this.translateToLibrasBtn.addEventListener('click', () => this.translateToLibras());
        }
        
        // Seletor de voz
        if (this.voiceSelect) {
            this.voiceSelect.addEventListener('change', (e) => {
                this.changeVoice(e.target.value);
            });
        }
        
        // Botão de prévia da voz
        if (this.previewVoiceBtn) {
            this.previewVoiceBtn.addEventListener('click', () => this.previewVoice());
        }
        
        // Campo de texto
        if (this.textInput) {
            this.textInput.addEventListener('input', () => {
                this.updateTextStats();
                
                // Parar fala se estiver falando
                if (this.isSpeaking) {
                    this.stopSpeaking();
                }
            });
            
            // Atalhos de teclado no campo de texto
            this.textInput.addEventListener('keydown', (e) => {
                // Ctrl+Enter para converter para voz
                if (e.ctrlKey && e.key === 'Enter') {
                    e.preventDefault();
                    this.speak();
                }
                
                // Ctrl+Shift+Enter para traduzir para Libras
                if (e.ctrlKey && e.shiftKey && e.key === 'Enter') {
                    e.preventDefault();
                    this.translateToLibras();
                }
                
                // Esc para parar
                if (e.key === 'Escape' && this.isSpeaking) {
                    this.stopSpeaking();
                }
            });
        }
        
        // Controles de ajuste (se existirem)
        this.setupAdjustmentControls();
    }
    
    setupAdjustmentControls() {
        // Controles de taxa, tom e volume
        const rateControl = document.getElementById('speech-rate');
        const pitchControl = document.getElementById('speech-pitch');
        const volumeControl = document.getElementById('speech-volume');
        
        if (rateControl) {
            rateControl.addEventListener('input', (e) => {
                this.settings.rate = parseFloat(e.target.value);
                this.updateRateDisplay();
                this.saveSettings();
            });
            
            // Carregar valor salvo
            const savedRate = localStorage.getItem('speechRate');
            if (savedRate) {
                rateControl.value = savedRate;
                this.settings.rate = parseFloat(savedRate);
                this.updateRateDisplay();
            }
        }
        
        if (pitchControl) {
            pitchControl.addEventListener('input', (e) => {
                this.settings.pitch = parseFloat(e.target.value);
                this.updatePitchDisplay();
                this.saveSettings();
            });
            
            const savedPitch = localStorage.getItem('speechPitch');
            if (savedPitch) {
                pitchControl.value = savedPitch;
                this.settings.pitch = parseFloat(savedPitch);
                this.updatePitchDisplay();
            }
        }
        
        if (volumeControl) {
            volumeControl.addEventListener('input', (e) => {
                this.settings.volume = parseFloat(e.target.value);
                this.updateVolumeDisplay();
                this.saveSettings();
            });
            
            const savedVolume = localStorage.getItem('speechVolume');
            if (savedVolume) {
                volumeControl.value = savedVolume;
                this.settings.volume = parseFloat(savedVolume);
                this.updateVolumeDisplay();
            }
        }
    }
    
    updateRateDisplay() {
        const rateValue = document.getElementById('rate-value');
        if (rateValue) {
            rateValue.textContent = this.settings.rate.toFixed(1);
        }
    }
    
    updatePitchDisplay() {
        const pitchValue = document.getElementById('pitch-value');
        if (pitchValue) {
            pitchValue.textContent = this.settings.pitch.toFixed(1);
        }
    }
    
    updateVolumeDisplay() {
        const volumeValue = document.getElementById('volume-value');
        if (volumeValue) {
            volumeValue.textContent = Math.round(this.settings.volume * 100) + '%';
        }
    }
    
    loadSettings() {
        const savedSettings = localStorage.getItem('textToSpeechSettings');
        if (savedSettings) {
            try {
                this.settings = { ...this.settings, ...JSON.parse(savedSettings) };
            } catch (error) {
                console.error('Erro ao carregar configurações:', error);
            }
        }
    }
    
    saveSettings() {
        localStorage.setItem('textToSpeechSettings', JSON.stringify(this.settings));
    }
    
    updateUI() {
        if (this.isSpeaking) {
            if (this.textToSpeechBtn) {
                this.textToSpeechBtn.innerHTML = '<i class="fas fa-stop"></i> Parar';
                this.textToSpeechBtn.classList.remove('btn-primary');
                this.textToSpeechBtn.classList.add('btn-secondary');
            }
            
            if (this.translateToLibrasBtn) {
                this.translateToLibrasBtn.disabled = true;
            }
            
            this.animateAvatar('speaking');
            
        } else {
            if (this.textToSpeechBtn) {
                this.textToSpeechBtn.innerHTML = '<i class="fas fa-volume-up"></i> Converter para Voz';
                this.textToSpeechBtn.classList.remove('btn-secondary');
                this.textToSpeechBtn.classList.add('btn-primary');
            }
            
            if (this.translateToLibrasBtn) {
                this.translateToLibrasBtn.disabled = false;
            }
            
            this.animateAvatar('idle');
        }
    }
    
    // ==========================================================================
    // CONTROLE PRINCIPAL
    // ==========================================================================
    
    speak() {
        if (this.isSpeaking) {
            this.stopSpeaking();
            return;
        }
        
        const text = this.textInput.value.trim();
        
        if (!text) {
            this.showMessage('Por favor, digite algum texto para converter em voz.', 'warning');
            this.textInput.focus();
            return;
        }
        
        if (!this.selectedVoice) {
            this.showError('Nenhuma voz disponível para síntese.');
            return;
        }
        
        try {
            // Criar utterance
            this.currentUtterance = new SpeechSynthesisUtterance(text);
            
            // Configurar utterance
            this.configureUtterance(this.currentUtterance);
            
            // Configurar eventos
            this.setupUtteranceEvents(this.currentUtterance);
            
            // Iniciar síntese
            this.synthesis.speak(this.currentUtterance);
            
            // Atualizar estado
            this.isSpeaking = true;
            this.updateUI();
            
            // Feedback
            this.showMessage('Convertendo texto em voz...', 'info');
            this.announceToScreenReader('Iniciando conversão de texto para voz');
            
        } catch (error) {
            console.error('Erro ao converter texto em voz:', error);
            this.showError('Erro ao converter texto em voz.');
            this.isSpeaking = false;
            this.updateUI();
        }
    }
    
    stopSpeaking() {
        if (!this.isSpeaking) return;
        
        this.synthesis.cancel();
        this.isSpeaking = false;
        this.currentUtterance = null;
        this.updateUI();
        
        this.showMessage('Conversão interrompida', 'info');
        this.announceToScreenReader('Conversão de texto para voz interrompida');
    }
    
    configureUtterance(utterance) {
        // Configurar voz
        utterance.voice = this.selectedVoice;
        utterance.lang = this.selectedVoice.lang || this.settings.language;
        
        // Configurar parâmetros
        utterance.rate = this.settings.rate;
        utterance.pitch = this.settings.pitch;
        utterance.volume = this.settings.volume;
        
        // Configurações adicionais
        utterance.text = utterance.text.substring(0, 5000); // Limitar tamanho
    }
    
    setupUtteranceEvents(utterance) {
        utterance.onstart = (event) => {
            console.log('🔊 Síntese iniciada:', event);
            this.onSpeechStart();
        };
        
        utterance.onend = (event) => {
            console.log('✅ Síntese concluída:', event);
            this.onSpeechEnd();
        };
        
        utterance.onerror = (event) => {
            console.error('❌ Erro na síntese:', event);
            this.onSpeechError(event);
        };
        
        utterance.onpause = (event) => {
            console.log('⏸️ Síntese pausada:', event);
            this.onSpeechPause();
        };
        
        utterance.onresume = (event) => {
            console.log('▶️ Síntese retomada:', event);
            this.onSpeechResume();
        };
        
        utterance.onboundary = (event) => {
            // Evento disparado em limites de palavras/frases
            this.onSpeechBoundary(event);
        };
    }
    
    // ==========================================================================
    // TRADUÇÃO PARA LIBRAS
    // ==========================================================================
    
    translateToLibras() {
        const text = this.textInput.value.trim();
        
        if (!text) {
            this.showMessage('Por favor, digite algum texto para traduzir.', 'warning');
            this.textInput.focus();
            return;
        }
        
        // Simular tradução para Libras
        this.simulateLibrasTranslation(text);
    }
    
    simulateLibrasTranslation(text) {
        console.log('🔄 Traduzindo para Libras:', text);
        
        // Animar avatar
        this.animateAvatar('translating');
        
        // Mostrar progresso
        this.showMessage('Traduzindo para Libras...', 'info');
        
        // Simular processamento
        setTimeout(() => {
            // Análise básica do texto
            const analysis = this.analyzeTextForTranslation(text);
            
            // Simular avatar traduzindo
            this.animateAvatar('signing');
            
            // Mostrar feedback
            this.showTranslationFeedback(analysis);
            
            // Anunciar para leitor de tela
            this.announceToScreenReader(`Texto traduzido para Libras. ${analysis.estimatedSigns} sinais estimados.`);
            
            // Retornar ao estado normal após alguns segundos
            setTimeout(() => {
                this.animateAvatar('idle');
            }, 3000);
            
        }, 1500);
    }
    
    analyzeTextForTranslation(text) {
        const words = text.trim().split(/\s+/);
        const sentences = text.split(/[.!?]+/).filter(s => s.trim());
        
        // Estimar número de sinais (aproximação)
        const estimatedSigns = Math.ceil(words.length * 0.7); // ~70% das palavras têm sinais
        
        return {
            words: words.length,
            sentences: sentences.length,
            estimatedSigns: estimatedSigns,
            complexity: words.length > 50 ? 'alta' : words.length > 20 ? 'média' : 'baixa'
        };
    }
    
    showTranslationFeedback(analysis) {
        const message = `
            <strong>Tradução concluída!</strong><br>
            Texto analisado: ${analysis.words} palavras, ${analysis.sentences} frases<br>
            Sinais estimados: ${analysis.estimatedSigns}<br>
            Complexidade: ${analysis.complexity}
        `;
        
        this.showMessage(message, 'success');
    }
    
    // ==========================================================================
    // CONTROLES DE VOZ
    // ==========================================================================
    
    changeVoice(voiceName) {
        const voice = this.voices.find(v => v.name === voiceName);
        
        if (voice) {
            this.selectedVoice = voice;
            this.saveSettings();
            
            this.showMessage(`Voz alterada para: ${voice.name}`, 'info');
            this.announceToScreenReader(`Voz alterada para ${voice.name}`);
        }
    }
    
    previewVoice() {
        if (!this.selectedVoice) {
            this.showMessage('Selecione uma voz primeiro.', 'warning');
            return;
        }
        
        const previewText = 'Esta é uma prévia da voz selecionada.';
        const utterance = new SpeechSynthesisUtterance(previewText);
        
        utterance.voice = this.selectedVoice;
        utterance.rate = this.settings.rate;
        utterance.pitch = this.settings.pitch;
        utterance.volume = this.settings.volume;
        
        utterance.onend = () => {
            this.showMessage('Prévia da voz concluída', 'info');
        };
        
        this.synthesis.speak(utterance);
        
        this.showMessage('Reproduzindo prévia da voz...', 'info');
    }
    
    // ==========================================================================
    // EVENTOS DE FALA
    // ==========================================================================
    
    onSpeechStart() {
        // Atualizar botão
        this.isSpeaking = true;
        this.updateUI();
        
        // Feedback
        if (this.textToSpeechBtn) {
            this.textToSpeechBtn.innerHTML = '<i class="fas fa-stop"></i> Parar';
        }
        
        this.animateAvatar('speaking');
        this.showMessage('Convertendo texto em voz...', 'info');
    }
    
    onSpeechEnd() {
        this.isSpeaking = false;
        this.currentUtterance = null;
        this.updateUI();
        
        // Feedback
        this.showMessage('Conversão concluída!', 'success');
        this.announceToScreenReader('Conversão de texto para voz concluída');
        
        // Simular tradução para Libras
        const text = this.textInput.value.trim();
        if (text) {
            setTimeout(() => {
                this.simulateLibrasTranslation(text);
            }, 500);
        }
    }
    
    onSpeechError(event) {
        this.isSpeaking = false;
        this.currentUtterance = null;
        this.updateUI();
        
        const errorMessage = this.getSpeechErrorMessage(event.error);
        this.showError(`Erro na síntese: ${errorMessage}`);
        this.announceToScreenReader(`Erro na síntese de voz: ${errorMessage}`);
    }
    
    onSpeechPause() {
        this.showMessage('Síntese pausada', 'info');
        this.animateAvatar('paused');
    }
    
    onSpeechResume() {
        this.showMessage('Síntese retomada', 'info');
        this.animateAvatar('speaking');
    }
    
    onSpeechBoundary(event) {
        // Destacar palavra/frase atual (opcional)
        // Pode ser usado para realçar texto sincronizado com a fala
    }
    
    getSpeechErrorMessage(error) {
        const errorMessages = {
            'canceled': 'Síntese cancelada.',
            'interrupted': 'Síntese interrompida.',
            'audio-busy': 'Áudio ocupado.',
            'audio-hardware': 'Erro de hardware de áudio.',
            'network': 'Erro de rede.',
            'synthesis-unavailable': 'Síntese indisponível.',
            'synthesis-failed': 'Falha na síntese.',
            'language-unavailable': 'Idioma indisponível.',
            'voice-unavailable': 'Voz indisponível.',
            'text-too-long': 'Texto muito longo.',
            'invalid-argument': 'Argumento inválido.'
        };
        
        return errorMessages[error] || `Erro desconhecido: ${error}`;
    }
    
    // ==========================================================================
    // UTILITÁRIOS
    // ==========================================================================
    
    updateTextStats() {
        const text = this.textInput.value;
        const words = text.trim().split(/\s+/).filter(word => word.length > 0);
        const characters = text.length;
        const sentences = text.split(/[.!?]+/).filter(s => s.trim()).length;
        
        // Atualizar elementos de estatística se existirem
        const wordCountElement = document.getElementById('word-count');
        const charCountElement = document.getElementById('char-count');
        const sentenceCountElement = document.getElementById('sentence-count');
        
        if (wordCountElement) wordCountElement.textContent = words.length;
        if (charCountElement) charCountElement.textContent = characters;
        if (sentenceCountElement) sentenceCountElement.textContent = sentences;
    }
    
    animateAvatar(state) {
        if (!this.avatar) return;
        
        // Remover todas as classes de animação
        this.avatar.classList.remove('speaking', 'translating', 'signing', 'idle', 'paused', 'error');
        
        // Adicionar classe baseada no estado
        this.avatar.classList.add(state);
        
        // Configurar animação específica
        switch(state) {
            case 'speaking':
                this.avatar.style.animation = 'pulse 0.8s infinite';
                this.avatar.style.background = 'linear-gradient(135deg, #007bff, #6610f2)';
                break;
                
            case 'translating':
                this.avatar.style.animation = 'bounce 0.5s infinite';
                this.avatar.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
                break;
                
            case 'signing':
                this.avatar.style.animation = 'wave 1s infinite';
                this.avatar.style.background = 'linear-gradient(135deg, #ff6b35, #ffd166)';
                break;
                
            case 'idle':
                this.avatar.style.animation = 'pulse 2s infinite';
                this.avatar.style.background = 'linear-gradient(135deg, #667eea, #764ba2)';
                break;
                
            case 'paused':
                this.avatar.style.animation = 'none';
                this.avatar.style.opacity = '0.7';
                break;
                
            case 'error':
                this.avatar.style.animation = 'shake 0.5s';
                this.avatar.style.background = 'linear-gradient(135deg, #dc3545, #e83e8c)';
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
    
    announceToScreenReader(message) {
        if (window.SoundBridge && window.SoundBridge.announceToScreenReader) {
            window.SoundBridge.announceToScreenReader(message);
        }
    }
    
    // ==========================================================================
    // EXPORTAÇÃO E CONFIGURAÇÃO
    // ==========================================================================
    
    exportText() {
        const text = this.textInput.value.trim();
        
        if (!text) {
            this.showMessage('Nada para exportar', 'warning');
            return;
        }
        
        const formats = [
            { name: 'Texto Simples (.txt)', extension: 'txt', mime: 'text/plain' },
            { name: 'Documento Word (.docx)', extension: 'docx', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
            { name: 'PDF (.pdf)', extension: 'pdf', mime: 'application/pdf' }
        ];
        
        // Simular menu de seleção
        const format = formats[0]; // Usar TXT por padrão
        
        const blob = new Blob([text], { type: format.mime });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `texto-soundbridge.${format.extension}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showMessage(`Texto exportado como ${format.name}`, 'success');
    }
    
    clearText() {
        this.textInput.value = '';
        this.updateTextStats();
        
        if (this.isSpeaking) {
            this.stopSpeaking();
        }
        
        this.showMessage('Texto limpo', 'info');
        this.announceToScreenReader('Texto limpo');
    }
}

// Inicializar quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    // Adicionar estilos CSS
    const styles = `
        /* Estilos para texto para voz */
        .text-stats {
            display: flex;
            gap: 1rem;
            margin-top: 0.5rem;
            font-size: 0.9rem;
            color: #6c757d;
        }
        
        .stat-badge {
            background: #e9ecef;
            padding: 0.25rem 0.75rem;
            border-radius: 15px;
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
        }
        
        .stat-badge i {
            color: #0056b3;
        }
        
        /* Animações do avatar */
        @keyframes wave {
            0%, 100% { transform: rotate(0deg); }
            25% { transform: rotate(10deg); }
            75% { transform: rotate(-10deg); }
        }
        
        .voice-controls {
            background: #f8f9fa;
            padding: 1rem;
            border-radius: 8px;
            margin: 1rem 0;
        }
        
        .adjustment-control {
            margin-bottom: 1rem;
        }
        
        .adjustment-control label {
            display: flex;
            justify-content: space-between;
            margin-bottom: 0.5rem;
            font-weight: 500;
        }
        
        .adjustment-control input[type="range"] {
            width: 100%;
        }
        
        .adjustment-value {
            color: #0056b3;
            font-weight: 600;
        }
    `;
    
    const styleSheet = document.createElement('style');
    styleSheet.textContent = styles;
    document.head.appendChild(styleSheet);
    
    // Inicializar o sistema
    window.textToSpeechSystem = new TextToSpeechSystem();
});