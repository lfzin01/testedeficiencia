// ==========================================================================
// SOUNDBRIDGE - LEGENDAS DE ÁUDIO
// ==========================================================================

class AudioSubtitlesSystem {
    constructor() {
        this.audioContext = null;
        this.audioProcessor = null;
        this.audioBuffer = null;
        
        // Elementos da interface
        this.audioUpload = document.getElementById('audio-upload');
        this.browseBtn = document.getElementById('browse-btn');
        this.uploadArea = document.getElementById('upload-area');
        this.generateSubtitlesBtn = document.getElementById('generate-subtitles');
        this.fileInfo = document.getElementById('file-info');
        this.progressContainer = document.getElementById('progress-container');
        this.progressBar = document.getElementById('progress');
        this.progressText = document.getElementById('progress-text');
        this.progressPercent = document.getElementById('progress-percent');
        this.subtitlesResult = document.getElementById('subtitles-result');
        this.subtitleFormat = document.getElementById('subtitle-format');
        
        // Configurações
        this.settings = {
            language: 'pt-BR',
            maxFileSize: 50 * 1024 * 1024, // 50MB
            supportedFormats: ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/ogg', 'audio/webm'],
            autoGenerate: false
        };
        
        // Estado
        this.currentFile = null;
        this.isProcessing = false;
        this.generatedSubtitles = null;
        
        // Inicializar
        this.init();
    }
    
    init() {
        console.log('📝 Inicializando sistema de legendas...');
        
        // Verificar suporte do navegador
        if (!this.checkBrowserSupport()) {
            this.showError('Seu navegador não suporta algumas funcionalidades necessárias.');
            return;
        }
        
        // Configurar eventos
        this.setupEventListeners();
        
        // Carregar configurações
        this.loadSettings();
        
        // Atualizar interface
        this.updateUI();
    }
    
    checkBrowserSupport() {
        return 'AudioContext' in window || 'webkitAudioContext' in window;
    }
    
    setupEventListeners() {
        // Upload de arquivo
        if (this.audioUpload) {
            this.audioUpload.addEventListener('change', (e) => this.handleFileSelect(e));
        }
        
        // Botão de navegação
        if (this.browseBtn) {
            this.browseBtn.addEventListener('click', () => this.audioUpload.click());
        }
        
        // Área de upload
        if (this.uploadArea) {
            this.uploadArea.addEventListener('dragover', (e) => this.handleDragOver(e));
            this.uploadArea.addEventListener('dragleave', (e) => this.handleDragLeave(e));
            this.uploadArea.addEventListener('drop', (e) => this.handleDrop(e));
            this.uploadArea.addEventListener('click', () => this.audioUpload.click());
        }
        
        // Botão de gerar legendas
        if (this.generateSubtitlesBtn) {
            this.generateSubtitlesBtn.addEventListener('click', () => this.generateSubtitles());
        }
        
        // Formato das legendas
        if (this.subtitleFormat) {
            this.subtitleFormat.addEventListener('change', () => this.updateSubtitleFormat());
        }
    }
    
    loadSettings() {
        const savedSettings = localStorage.getItem('subtitlesSettings');
        if (savedSettings) {
            try {
                this.settings = { ...this.settings, ...JSON.parse(savedSettings) };
            } catch (error) {
                console.error('Erro ao carregar configurações:', error);
            }
        }
    }
    
    saveSettings() {
        localStorage.setItem('subtitlesSettings', JSON.stringify(this.settings));
    }
    
    updateUI() {
        if (this.generateSubtitlesBtn) {
            this.generateSubtitlesBtn.disabled = !this.currentFile || this.isProcessing;
        }
    }
    
    // ==========================================================================
    // MANIPULAÇÃO DE ARQUIVOS
    // ==========================================================================
    
    handleFileSelect(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        this.processSelectedFile(file);
    }
    
    handleDragOver(event) {
        event.preventDefault();
        event.stopPropagation();
        
        if (this.uploadArea) {
            this.uploadArea.classList.add('drag-over');
            this.uploadArea.style.borderColor = '#0056b3';
            this.uploadArea.style.background = 'rgba(0, 86, 179, 0.1)';
        }
    }
    
    handleDragLeave(event) {
        event.preventDefault();
        event.stopPropagation();
        
        if (this.uploadArea) {
            this.uploadArea.classList.remove('drag-over');
            this.uploadArea.style.borderColor = '';
            this.uploadArea.style.background = '';
        }
    }
    
    handleDrop(event) {
        event.preventDefault();
        event.stopPropagation();
        
        if (this.uploadArea) {
            this.uploadArea.classList.remove('drag-over');
            this.uploadArea.style.borderColor = '';
            this.uploadArea.style.background = '';
        }
        
        const files = event.dataTransfer.files;
        if (files.length > 0) {
            const file = files[0];
            this.processSelectedFile(file);
            
            // Atualizar input de arquivo
            if (this.audioUpload) {
                const dataTransfer = new DataTransfer();
                dataTransfer.items.add(file);
                this.audioUpload.files = dataTransfer.files;
            }
        }
    }
    
    processSelectedFile(file) {
        console.log('📁 Arquivo selecionado:', file);
        
        // Validar arquivo
        if (!this.validateFile(file)) {
            this.showError('Arquivo inválido. Por favor, selecione um arquivo de áudio válido.');
            this.clearFile();
            return;
        }
        
        // Validar tamanho
        if (file.size > this.settings.maxFileSize) {
            this.showError(`Arquivo muito grande. Tamanho máximo: ${this.formatFileSize(this.settings.maxFileSize)}`);
            this.clearFile();
            return;
        }
        
        // Atualizar estado
        this.currentFile = file;
        
        // Mostrar informações do arquivo
        this.displayFileInfo(file);
        
        // Habilitar botão de geração
        this.updateUI();
        
        // Feedback
        this.showMessage('Arquivo carregado com sucesso!', 'success');
        this.announceToScreenReader(`Arquivo ${file.name} carregado com sucesso`);
        
        // Pré-processar áudio (opcional)
        this.preprocessAudio(file);
    }
    
    validateFile(file) {
        // Verificar tipo
        if (!file.type.startsWith('audio/')) {
            return false;
        }
        
        // Verificar extensões suportadas
        const extension = file.name.split('.').pop().toLowerCase();
        const supportedExtensions = ['mp3', 'wav', 'm4a', 'ogg', 'webm', 'flac', 'aac'];
        
        if (!supportedExtensions.includes(extension)) {
            return false;
        }
        
        return true;
    }
    
    displayFileInfo(file) {
        if (!this.fileInfo) return;
        
        const fileSize = this.formatFileSize(file.size);
        const fileType = file.type || 'Desconhecido';
        const duration = 'Processando...';
        
        this.fileInfo.innerHTML = `
            <div class="file-info-content">
                <div class="file-icon">
                    <i class="fas fa-file-audio"></i>
                </div>
                <div class="file-details">
                    <div class="file-name">${file.name}</div>
                    <div class="file-meta">
                        <span><i class="fas fa-hdd"></i> ${fileSize}</span>
                        <span><i class="fas fa-file-code"></i> ${fileType}</span>
                        <span><i class="fas fa-clock"></i> ${duration}</span>
                    </div>
                </div>
                <button class="btn-small btn-remove-file" onclick="audioSubtitlesSystem.clearFile()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
    }
    
    clearFile() {
        this.currentFile = null;
        this.audioBuffer = null;
        
        if (this.audioUpload) {
            this.audioUpload.value = '';
        }
        
        if (this.fileInfo) {
            this.fileInfo.innerHTML = '';
        }
        
        if (this.subtitlesResult) {
            this.subtitlesResult.innerHTML = `
                <div class="result-placeholder">
                    <i class="fas fa-closed-captioning"></i>
                    <p>Legendas geradas aparecerão aqui</p>
                </div>
            `;
        }
        
        this.updateUI();
        this.hideProgress();
        
        this.showMessage('Arquivo removido', 'info');
    }
    
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    // ==========================================================================
    // PRÉ-PROCESSAMENTO DE ÁUDIO
    // ==========================================================================
    
    async preprocessAudio(file) {
        try {
            // Criar contexto de áudio
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.audioContext = new AudioContext();
            
            // Carregar arquivo como ArrayBuffer
            const arrayBuffer = await file.arrayBuffer();
            
            // Decodificar áudio
            this.audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
            
            // Calcular duração
            const duration = this.audioBuffer.duration;
            this.updateFileDuration(duration);
            
            // Análise básica do áudio
            this.analyzeAudio(this.audioBuffer);
            
            console.log('✅ Áudio pré-processado:', {
                duration: duration,
                sampleRate: this.audioBuffer.sampleRate,
                channels: this.audioBuffer.numberOfChannels
            });
            
        } catch (error) {
            console.error('Erro no pré-processamento de áudio:', error);
            this.showError('Erro ao processar o arquivo de áudio.');
        }
    }
    
    updateFileDuration(duration) {
        if (!this.fileInfo) return;
        
        const durationElement = this.fileInfo.querySelector('.file-meta span:nth-child(3)');
        if (durationElement) {
            const minutes = Math.floor(duration / 60);
            const seconds = Math.floor(duration % 60);
            durationElement.innerHTML = `<i class="fas fa-clock"></i> ${minutes}:${seconds.toString().padStart(2, '0')}`;
        }
    }
    
    analyzeAudio(audioBuffer) {
        // Análise básica do áudio
        const analysis = {
            duration: audioBuffer.duration,
            sampleRate: audioBuffer.sampleRate,
            channels: audioBuffer.numberOfChannels,
            sampleLength: audioBuffer.length
        };
        
        console.log('📊 Análise do áudio:', analysis);
        
        // Exibir análise se houver elemento
        this.displayAudioAnalysis(analysis);
    }
    
    displayAudioAnalysis(analysis) {
        const analysisElement = document.getElementById('audio-analysis');
        if (!analysisElement) return;
        
        analysisElement.innerHTML = `
            <div class="analysis-grid">
                <div class="analysis-item">
                    <i class="fas fa-clock"></i>
                    <span>${Math.round(analysis.duration)} segundos</span>
                </div>
                <div class="analysis-item">
                    <i class="fas fa-wave-square"></i>
                    <span>${analysis.sampleRate.toLocaleString()} Hz</span>
                </div>
                <div class="analysis-item">
                    <i class="fas fa-sliders-h"></i>
                    <span>${analysis.channels} canal(is)</span>
                </div>
            </div>
        `;
    }
    
    // ==========================================================================
    // GERAÇÃO DE LEGENDAS
    // ==========================================================================
    
    async generateSubtitles() {
        if (!this.currentFile) {
            this.showMessage('Por favor, selecione um arquivo de áudio primeiro.', 'warning');
            return;
        }
        
        if (this.isProcessing) {
            this.showMessage('Já está processando...', 'info');
            return;
        }
        
        try {
            // Iniciar processamento
            this.isProcessing = true;
            this.updateUI();
            this.showProgress('Iniciando processamento...', 0);
            
            // Simular processamento (em implementação real, usar API de transcrição)
            await this.simulateTranscription();
            
            // Gerar legendas simuladas
            this.generatedSubtitles = this.generateSampleSubtitles();
            
            // Exibir legendas
            this.displaySubtitles(this.generatedSubtitles);
            
            // Feedback
            this.showMessage('Legendas geradas com sucesso!', 'success');
            this.announceToScreenReader('Legendas geradas com sucesso');
            
        } catch (error) {
            console.error('Erro ao gerar legendas:', error);
            this.showError('Erro ao gerar legendas. Tente novamente.');
        } finally {
            this.isProcessing = false;
            this.updateUI();
            this.hideProgress();
        }
    }
    
    async simulateTranscription() {
        return new Promise((resolve) => {
            let progress = 0;
            
            const interval = setInterval(() => {
                progress += Math.random() * 10;
                
                if (progress >= 100) {
                    progress = 100;
                    clearInterval(interval);
                    
                    this.updateProgress('Processamento concluído', progress);
                    setTimeout(resolve, 500);
                } else {
                    const messages = [
                        'Analisando áudio...',
                        'Convertendo fala em texto...',
                        'Processando palavras...',
                        'Corrigindo transcrição...',
                        'Formatando legendas...'
                    ];
                    
                    const messageIndex = Math.floor(progress / 20);
                    const message = messages[Math.min(messageIndex, messages.length - 1)];
                    
                    this.updateProgress(message, progress);
                }
            }, 200);
        });
    }
    
    generateSampleSubtitles() {
        // Em uma implementação real, isso viria de um serviço de transcrição
        return [
            {
                id: 1,
                start: '00:00:01,000',
                end: '00:00:04,000',
                text: 'Olá, bem-vindo ao SoundBridge.',
                confidence: 0.95
            },
            {
                id: 2,
                start: '00:00:04,500',
                end: '00:00:07,000',
                text: 'Esta é uma demonstração do gerador de legendas.',
                confidence: 0.92
            },
            {
                id: 3,
                start: '00:00:07,500',
                end: '00:00:11,000',
                text: 'Em uma implementação real, o áudio seria transcrito automaticamente.',
                confidence: 0.88
            },
            {
                id: 4,
                start: '00:00:11,500',
                end: '00:00:15,000',
                text: 'Obrigado por usar nossa plataforma!',
                confidence: 0.96
            },
            {
                id: 5,
                start: '00:00:15,500',
                end: '00:00:19,000',
                text: 'A tecnologia de reconhecimento de fala está em constante evolução.',
                confidence: 0.90
            },
            {
                id: 6,
                start: '00:00:19,500',
                end: '00:00:23,000',
                text: 'Em breve, teremos tradução automática para Libras.',
                confidence: 0.93
            },
            {
                id: 7,
                start: '00:00:23,500',
                end: '00:00:27,000',
                text: 'Continue explorando nossas ferramentas de acessibilidade.',
                confidence: 0.94
            }
        ];
    }
    
    displaySubtitles(subtitles) {
        if (!this.subtitlesResult) return;
        
        // Formatar legendas baseado no formato selecionado
        const format = this.subtitleFormat ? this.subtitleFormat.value : 'srt';
        const formattedContent = this.formatSubtitles(subtitles, format);
        
        // Criar interface de visualização
        this.subtitlesResult.innerHTML = this.createSubtitlesInterface(subtitles, formattedContent, format);
        
        // Adicionar eventos aos botões
        this.setupSubtitlesActions();
    }
    
    formatSubtitles(subtitles, format) {
        switch(format) {
            case 'srt':
                return this.formatSRT(subtitles);
            case 'vtt':
                return this.formatVTT(subtitles);
            case 'txt':
                return this.formatTXT(subtitles);
            default:
                return this.formatSRT(subtitles);
        }
    }
    
    formatSRT(subtitles) {
        return subtitles.map(sub => 
            `${sub.id}\n` +
            `${sub.start} --> ${sub.end}\n` +
            `${sub.text}\n`
        ).join('\n');
    }
    
    formatVTT(subtitles) {
        let vtt = 'WEBVTT\n\n';
        vtt += subtitles.map(sub => 
            `${sub.start.replace(',', '.')} --> ${sub.end.replace(',', '.')}\n` +
            `${sub.text}\n`
        ).join('\n');
        return vtt;
    }
    
    formatTXT(subtitles) {
        return subtitles.map(sub => 
            `[${sub.start} - ${sub.end}] ${sub.text}`
        ).join('\n\n');
    }
    
    createSubtitlesInterface(subtitles, formattedContent, format) {
        const formatName = this.getFormatName(format);
        
        return `
            <div class="subtitles-container">
                <div class="subtitles-header">
                    <h4><i class="fas fa-closed-captioning"></i> Legendas Geradas</h4>
                    <div class="subtitles-meta">
                        <span class="badge">${subtitles.length} legendas</span>
                        <span class="badge">${formatName}</span>
                    </div>
                </div>
                
                <div class="subtitles-preview">
                    <div class="preview-header">
                        <h5>Pré-visualização</h5>
                        <button class="btn-small btn-play-preview" onclick="audioSubtitlesSystem.previewSubtitles()">
                            <i class="fas fa-play"></i> Prévia
                        </button>
                    </div>
                    
                    <div class="preview-content">
                        ${this.createSubtitlesPreview(subtitles)}
                    </div>
                </div>
                
                <div class="subtitles-raw">
                    <div class="raw-header">
                        <h5>Código ${formatName}</h5>
                        <button class="btn-small btn-copy-code" data-content="${btoa(formattedContent)}">
                            <i class="fas fa-copy"></i> Copiar
                        </button>
                    </div>
                    
                    <pre class="raw-content"><code>${formattedContent}</code></pre>
                </div>
                
                <div class="subtitles-actions">
                    <button class="btn btn-primary btn-download" data-content="${btoa(formattedContent)}" data-format="${format}">
                        <i class="fas fa-download"></i> Baixar ${formatName}
                    </button>
                    <button class="btn btn-secondary btn-export-json" onclick="audioSubtitlesSystem.exportAsJSON()">
                        <i class="fas fa-file-export"></i> Exportar JSON
                    </button>
                    <button class="btn btn-outline btn-edit" onclick="audioSubtitlesSystem.editSubtitles()">
                        <i class="fas fa-edit"></i> Editar Legendas
                    </button>
                </div>
            </div>
        `;
    }
    
    createSubtitlesPreview(subtitles) {
        return subtitles.map(sub => `
            <div class="subtitle-item" data-id="${sub.id}">
                <div class="subtitle-timestamp">
                    <i class="fas fa-clock"></i>
                    <span>${sub.start} → ${sub.end}</span>
                    <span class="confidence confidence-${this.getConfidenceLevel(sub.confidence)}">
                        ${Math.round(sub.confidence * 100)}%
                    </span>
                </div>
                <div class="subtitle-text">${sub.text}</div>
                <button class="btn-small btn-edit-subtitle" data-id="${sub.id}">
                    <i class="fas fa-pen"></i>
                </button>
            </div>
        `).join('');
    }
    
    getFormatName(format) {
        const names = {
            'srt': 'SRT',
            'vtt': 'WebVTT',
            'txt': 'Texto'
        };
        return names[format] || format.toUpperCase();
    }
    
    getConfidenceLevel(confidence) {
        if (confidence >= 0.9) return 'high';
        if (confidence >= 0.7) return 'medium';
        return 'low';
    }
    
    setupSubtitlesActions() {
        // Botão de copiar
        const copyBtn = this.subtitlesResult.querySelector('.btn-copy-code');
        if (copyBtn) {
            copyBtn.addEventListener('click', (e) => {
                const content = atob(e.target.closest('.btn-copy-code').dataset.content);
                this.copyToClipboard(content);
            });
        }
        
        // Botão de download
        const downloadBtn = this.subtitlesResult.querySelector('.btn-download');
        if (downloadBtn) {
            downloadBtn.addEventListener('click', (e) => {
                const content = atob(e.target.closest('.btn-download').dataset.content);
                const format = e.target.closest('.btn-download').dataset.format;
                this.downloadSubtitles(content, format);
            });
        }
        
        // Botões de edição
        const editButtons = this.subtitlesResult.querySelectorAll('.btn-edit-subtitle');
        editButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const subtitleId = e.target.closest('.btn-edit-subtitle').dataset.id;
                this.editSubtitle(subtitleId);
            });
        });
    }
    
    // ==========================================================================
    // AÇÕES DO USUÁRIO
    // ==========================================================================
    
    previewSubtitles() {
        if (!this.generatedSubtitles || this.generatedSubtitles.length === 0) {
            this.showMessage('Nenhuma legenda para pré-visualizar', 'warning');
            return;
        }
        
        this.showMessage('Reproduzindo prévia das legendas...', 'info');
        
        // Simular reprodução
        let currentIndex = 0;
        
        const playNext = () => {
            if (currentIndex >= this.generatedSubtitles.length) {
                this.showMessage('Prévia concluída', 'success');
                return;
            }
            
            const subtitle = this.generatedSubtitles[currentIndex];
            
            // Destacar legenda atual
            const subtitleElement = document.querySelector(`.subtitle-item[data-id="${subtitle.id}"]`);
            if (subtitleElement) {
                subtitleElement.classList.add('active');
                
                // Remover destaque após alguns segundos
                setTimeout(() => {
                    subtitleElement.classList.remove('active');
                }, 3000);
            }
            
            // Anunciar para leitor de tela
            this.announceToScreenReader(`Legenda ${currentIndex + 1}: ${subtitle.text}`);
            
            currentIndex++;
            
            // Calcular tempo para próxima legenda
            const currentTime = this.parseTime(subtitle.end);
            const nextTime = currentIndex < this.generatedSubtitles.length ? 
                this.parseTime(this.generatedSubtitles[currentIndex].start) : null;
            
            const delay = nextTime ? (nextTime - currentTime) * 1000 : 3000;
            
            setTimeout(playNext, delay);
        };
        
        playNext();
    }
    
    parseTime(timeString) {
        // Converter formato "00:00:01,000" para segundos
        const parts = timeString.split(/[:,]/);
        const hours = parseInt(parts[0]);
        const minutes = parseInt(parts[1]);
        const seconds = parseInt(parts[2]);
        const milliseconds = parseInt(parts[3]);
        
        return hours * 3600 + minutes * 60 + seconds + milliseconds / 1000;
    }
    
    copyToClipboard(content) {
        navigator.clipboard.writeText(content)
            .then(() => {
                this.showMessage('Legendas copiadas para a área de transferência!', 'success');
                this.announceToScreenReader('Legendas copiadas');
            })
            .catch(err => {
                console.error('Erro ao copiar:', err);
                this.showError('Erro ao copiar legendas');
            });
    }
    
    downloadSubtitles(content, format) {
        const extension = format === 'vtt' ? 'vtt' : format === 'txt' ? 'txt' : 'srt';
        const filename = `legendas-soundbridge.${extension}`;
        const mimeType = format === 'vtt' ? 'text/vtt' : 'text/plain';
        
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showMessage(`Legendas baixadas como ${filename}`, 'success');
        this.announceToScreenReader(`Legendas baixadas como ${filename}`);
    }
    
    exportAsJSON() {
        if (!this.generatedSubtitles) {
            this.showMessage('Nenhuma legenda para exportar', 'warning');
            return;
        }
        
        const exportData = {
            metadata: {
                originalFile: this.currentFile ? this.currentFile.name : 'Desconhecido',
                generatedAt: new Date().toISOString(),
                totalSubtitles: this.generatedSubtitles.length,
                language: this.settings.language
            },
            subtitles: this.generatedSubtitles
        };
        
        const content = JSON.stringify(exportData, null, 2);
        const blob = new Blob([content], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = 'legendas-soundbridge.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showMessage('Legendas exportadas como JSON', 'success');
    }
    
    editSubtitles() {
        this.showMessage('Editor de legendas em desenvolvimento!', 'info');
        // Em uma implementação real, abriria um editor de legendas
    }
    
    editSubtitle(subtitleId) {
        const subtitle = this.generatedSubtitles.find(s => s.id == subtitleId);
        if (subtitle) {
            const newText = prompt('Editar legenda:', subtitle.text);
            if (newText !== null && newText.trim() !== '') {
                subtitle.text = newText.trim();
                this.displaySubtitles(this.generatedSubtitles);
                this.showMessage('Legenda atualizada!', 'success');
            }
        }
    }
    
    updateSubtitleFormat() {
        if (this.generatedSubtitles) {
            this.displaySubtitles(this.generatedSubtitles);
        }
    }
    
    // ==========================================================================
    // CONTROLE DE PROGRESSO
    // ==========================================================================
    
    showProgress(message, percentage) {
        if (this.progressContainer) {
            this.progressContainer.style.display = 'block';
        }
        
        this.updateProgress(message, percentage);
    }
    
    updateProgress(message, percentage) {
        if (this.progressText) {
            this.progressText.textContent = message;
        }
        
        if (this.progressPercent) {
            this.progressPercent.textContent = `${Math.round(percentage)}%`;
        }
        
        if (this.progressBar) {
            this.progressBar.style.width = `${percentage}%`;
        }
    }
    
    hideProgress() {
        if (this.progressContainer) {
            this.progressContainer.style.display = 'none';
        }
        
        if (this.progressBar) {
            this.progressBar.style.width = '0%';
        }
    }
    
    // ==========================================================================
    // FEEDBACK E UTILITÁRIOS
    // ==========================================================================
    
    showMessage(message, type = 'info') {
        if (window.SoundBridge && window.SoundBridge.showNotification) {
            window.SoundBridge.showNotification(message, type);
        } else {
            console.log(`${type.toUpperCase()}: ${message}`);
        }
    }
    
    showError(message) {
        this.showMessage(message, 'error');
    }
    
    announceToScreenReader(message) {
        if (window.SoundBridge && window.SoundBridge.announceToScreenReader) {
            window.SoundBridge.announceToScreenReader(message);
        }
    }
}

// Inicializar quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    // Adicionar estilos CSS
    const styles = `
        /* Estilos para legendas de áudio */
        
        .file-info-content {
            display: flex;
            align-items: center;
            gap: 1rem;
            padding: 1rem;
            background: white;
            border-radius: 8px;
            border: 1px solid #dee2e6;
            margin-top: 1rem;
        }
        
        .file-icon {
            width: 50px;
            height: 50px;
            background: linear-gradient(135deg, #0056b3, #0066cc);
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 1.5rem;
        }
        
        .file-details {
            flex: 1;
        }
        
        .file-name {
            font-weight: 600;
            color: #212529;
            margin-bottom: 0.25rem;
            word-break: break-all;
        }
        
        .file-meta {
            display: flex;
            gap: 1rem;
            color: #6c757d;
            font-size: 0.9rem;
        }
        
        .file-meta span {
            display: flex;
            align-items: center;
            gap: 0.25rem;
        }
        
        .btn-remove-file {
            background: #f8f9fa;
            border: 1px solid #dee2e6;
            color: #6c757d;
        }
        
        .btn-remove-file:hover {
            background: #dc3545;
            color: white;
            border-color: #dc3545;
        }
        
        /* Container de legendas */
        .subtitles-container {
            background: white;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        }
        
        .subtitles-header {
            padding: 1.5rem;
            background: linear-gradient(135deg, #0056b3, #0066cc);
            color: white;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        
        .subtitles-meta {
            display: flex;
            gap: 0.5rem;
        }
        
        .badge {
            background: rgba(255, 255, 255, 0.2);
            padding: 0.25rem 0.75rem;
            border-radius: 15px;
            font-size: 0.85rem;
            font-weight: 500;
        }
        
        /* Pré-visualização */
        .subtitles-preview,
        .subtitles-raw {
            padding: 1.5rem;
            border-bottom: 1px solid #e9ecef;
        }
        
        .preview-header,
        .raw-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 1rem;
        }
        
        .preview-content {
            max-height: 300px;
            overflow-y: auto;
            padding: 0.5rem;
            background: #f8f9fa;
            border-radius: 8px;
        }
        
        .subtitle-item {
            display: flex;
            align-items: flex-start;
            gap: 1rem;
            padding: 1rem;
            background: white;
            border-radius: 8px;
            margin-bottom: 0.5rem;
            border: 1px solid #e9ecef;
            transition: all 0.3s ease;
            position: relative;
        }
        
        .subtitle-item.active {
            border-color: #0056b3;
            background: rgba(0, 86, 179, 0.05);
            box-shadow: 0 2px 4px rgba(0, 86, 179, 0.1);
        }
        
        .subtitle-timestamp {
            min-width: 180px;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            color: #6c757d;
            font-size: 0.9rem;
        }
        
        .confidence {
            padding: 0.1rem 0.5rem;
            border-radius: 10px;
            font-size: 0.75rem;
            font-weight: 600;
        }
        
        .confidence-high {
            background: #d4edda;
            color: #155724;
        }
        
        .confidence-medium {
            background: #fff3cd;
            color: #856404;
        }
        
        .confidence-low {
            background: #f8d7da;
            color: #721c24;
        }
        
        .subtitle-text {
            flex: 1;
            line-height: 1.5;
        }
        
        .btn-edit-subtitle {
            opacity: 0;
            transition: opacity 0.3s;
        }
        
        .subtitle-item:hover .btn-edit-subtitle {
            opacity: 1;
        }
        
        /* Código fonte */
        .raw-content {
            background: #2d2d2d;
            color: #f8f9fa;
            padding: 1rem;
            border-radius: 8px;
            overflow-x: auto;
            font-family: 'Courier New', monospace;
            font-size: 0.9rem;
            line-height: 1.4;
            max-height: 300px;
        }
        
        .raw-content code {
            color: #e9ecef;
        }
        
        /* Ações */
        .subtitles-actions {
            padding: 1.5rem;
            display: flex;
            gap: 1rem;
            flex-wrap: wrap;
        }
        
        /* Análise de áudio */
        .analysis-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 1rem;
            margin-top: 1rem;
        }
        
        .analysis-item {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            padding: 0.75rem;
            background: white;
            border-radius: 8px;
            border: 1px solid #dee2e6;
        }
        
        .analysis-item i {
            color: #0056b3;
            font-size: 1.2rem;
        }
        
        /* Área de upload com drag & drop */
        .drag-over {
            border-color: #0056b3 !important;
            background: rgba(0, 86, 179, 0.1) !important;
            transform: scale(1.02);
            transition: all 0.3s ease;
        }
    `;
    
    const styleSheet = document.createElement('style');
    styleSheet.textContent = styles;
    document.head.appendChild(styleSheet);
    
    // Inicializar o sistema
    window.audioSubtitlesSystem = new AudioSubtitlesSystem();
});