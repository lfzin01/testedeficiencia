// ==========================================================================
// SOUNDBRIDGE - ACADEMIA DE LIBRAS PROFISSIONAL
// ==========================================================================

class LibrasAcademy {
    constructor() {
        // Dicionário oficial de Libras com sinais profissionais
        this.dictionary = this.getProfessionalLibrasDictionary();
        this.currentCategory = 'all';
        this.currentPage = 1;
        this.itemsPerPage = 12;
        this.searchTerm = '';
        
        // Sistema de desafios
        this.currentChallenge = null;
        this.challengeScore = 0;
        this.currentQuestionIndex = 0;
        this.challengeQuestions = [];
        this.timer = null;
        this.timeLeft = 30;
        
        // Progresso do usuário
        this.userProgress = JSON.parse(localStorage.getItem('librasProgress')) || {
            level: 1,
            xp: 0,
            learnedSigns: [],
            completedChallenges: [],
            dailyStreak: 0,
            lastPractice: null
        };
        
        // Inicializar
        this.init();
    }
    
    init() {
        console.log('🎓 Inicializando Academia de Libras...');
        
        this.initializeDictionary();
        this.initializeChallenges();
        this.initializeCulture();
        this.initializeProgress();
        this.initializeEvents();
        
        // Atualizar interface
        this.updateProgressUI();
    }
    
    // ==========================================================================
    // DICIONÁRIO PROFISSIONAL DE LIBRAS
    // ==========================================================================
    
    getProfessionalLibrasDictionary() {
        return [
            // ============ CUMPRIMENTOS ============
            {
                id: 1,
                portugues: 'OLÁ',
                libras: 'Mão direita aberta, palma para frente, realizar movimento de vai-e-vem na altura do ombro',
                categoria: 'cumprimentos',
                icone: 'hand-wave',
                nivel: 'iniciante',
                descricao: 'Sinal universal de saudação',
                video: 'ola',
                exemplos: ['Olá, tudo bem?', 'Olá, prazer em conhecê-lo']
            },
            {
                id: 2,
                portugues: 'BOM DIA',
                libras: 'Mão espalmada no queixo (BOM) + Mão fazendo arco do nascer ao pôr-do-sol (DIA)',
                categoria: 'cumprimentos',
                icone: 'sun',
                nivel: 'iniciante',
                descricao: 'Saudação matinal',
                video: 'bom-dia',
                exemplos: ['Bom dia, como você está?']
            },
            {
                id: 3,
                portugues: 'BOA TARDE',
                libras: 'Mão espalmada no queixo (BOA) + Antebraço horizontal com movimento descendente (TARDE)',
                categoria: 'cumprimentos',
                icone: 'sun',
                nivel: 'iniciante',
                descricao: 'Saudação vespertina',
                video: 'boa-tarde'
            },
            {
                id: 4,
                portugues: 'BOA NOITE',
                libras: 'Mão espalmada no queixo (BOA) + Mãos cruzadas no peito (NOITE)',
                categoria: 'cumprimentos',
                icone: 'moon',
                nivel: 'iniciante',
                descricao: 'Saudação noturna ou de despedida',
                video: 'boa-noite'
            },
            {
                id: 5,
                portugues: 'OBRIGADO/A',
                libras: 'Mão aberta no queixo, movendo para frente',
                categoria: 'cumprimentos',
                icone: 'hand-heart',
                nivel: 'iniciante',
                descricao: 'Expressão de gratidão',
                video: 'obrigado'
            },
            {
                id: 6,
                portugues: 'DE NADA',
                libras: 'Mãos abertas se afastando do corpo',
                categoria: 'cumprimentos',
                icone: 'hands',
                nivel: 'iniciante',
                descricao: 'Resposta a agradecimento',
                video: 'de-nada'
            },
            {
                id: 7,
                portugues: 'POR FAVOR',
                libras: 'Mão aberta fazendo círculo no peito',
                categoria: 'cumprimentos',
                icone: 'hand-praying',
                nivel: 'iniciante',
                descricao: 'Expressão de cortesia',
                video: 'por-favor'
            },
            {
                id: 8,
                portugues: 'COM LICENÇA',
                libras: 'Mão espalmada movendo-se para frente entre as pessoas',
                categoria: 'cumprimentos',
                icone: 'person-walking',
                nivel: 'iniciante',
                descricao: 'Pedido de passagem',
                video: 'com-licenca'
            },
            
            // ============ FAMÍLIA ============
            {
                id: 9,
                portugues: 'MÃE',
                libras: 'Polegar da mão aberta tocando o queixo',
                categoria: 'familia',
                icone: 'female',
                nivel: 'iniciante',
                descricao: 'Figura materna',
                video: 'mae'
            },
            {
                id: 10,
                portugues: 'PAI',
                libras: 'Polegar da mão aberta tocando a testa',
                categoria: 'familia',
                icone: 'male',
                nivel: 'iniciante',
                descricao: 'Figura paterna',
                video: 'pai'
            },
            {
                id: 11,
                portugues: 'FILHO/A',
                libras: 'Mão direita em "F" deslizando da testa para frente',
                categoria: 'familia',
                icone: 'child',
                nivel: 'iniciante',
                descricao: 'Descendente direto',
                video: 'filho'
            },
            {
                id: 12,
                portugues: 'IRMÃO',
                libras: 'Dedos indicador e médio juntos tocando a testa',
                categoria: 'familia',
                icone: 'user-friends',
                nivel: 'iniciante',
                descricao: 'Irmão do sexo masculino',
                video: 'irmao'
            },
            {
                id: 13,
                portugues: 'IRMÃ',
                libras: 'Dedos indicador e médio juntos tocando o queixo',
                categoria: 'familia',
                icone: 'user-friends',
                nivel: 'iniciante',
                descricao: 'Irmã do sexo feminino',
                video: 'irma'
            },
            {
                id: 14,
                portugues: 'AVÓ',
                libras: 'Polegar tocando o queixo duas vezes',
                categoria: 'familia',
                icone: 'female',
                nivel: 'iniciante',
                descricao: 'Mãe dos pais',
                video: 'avo-f'
            },
            {
                id: 15,
                portugues: 'AVÔ',
                libras: 'Polegar tocando a testa duas vezes',
                categoria: 'familia',
                icone: 'male',
                nivel: 'iniciante',
                descricao: 'Pai dos pais',
                video: 'avo-m'
            },
            {
                id: 16,
                portugues: 'FAMÍLIA',
                libras: 'Mãos em "F" girando uma em torno da outra',
                categoria: 'familia',
                icone: 'users',
                nivel: 'iniciante',
                descricao: 'Grupo familiar',
                video: 'familia'
            },
            
            // ============ ALIMENTOS ============
            {
                id: 17,
                portugues: 'ÁGUA',
                libras: 'Letra "W" com três dedos no queixo',
                categoria: 'comida',
                icone: 'glass-water',
                nivel: 'iniciante',
                descricao: 'Líquido vital',
                video: 'agua'
            },
            {
                id: 18,
                portugues: 'PÃO',
                libras: 'Mãos em concha batendo uma na outra',
                categoria: 'comida',
                icone: 'bread-slice',
                nivel: 'iniciante',
                descricao: 'Alimento básico',
                video: 'pao'
            },
            {
                id: 19,
                portugues: 'LEITE',
                libras: 'Mão fechada como se estivesse ordenhando',
                categoria: 'comida',
                icone: 'mug-hot',
                nivel: 'iniciante',
                descricao: 'Bebida láctea',
                video: 'leite'
            },
            {
                id: 20,
                portugues: 'ARROZ',
                libras: 'Mão em concha fazendo movimento de pegar arroz',
                categoria: 'comida',
                icone: 'bowl-rice',
                nivel: 'iniciante',
                descricao: 'Cereal base da alimentação',
                video: 'arroz'
            },
            {
                id: 21,
                portugues: 'FEIJÃO',
                libras: 'Dedos polegar e indicador pinçando várias vezes',
                categoria: 'comida',
                icone: 'seedling',
                nivel: 'iniciante',
                descricao: 'Grão alimentício',
                video: 'feijao'
            },
            {
                id: 22,
                portugues: 'CARNE',
                libras: 'Dedos pinçando a pele do braço oposto',
                categoria: 'comida',
                icone: 'drumstick-bite',
                nivel: 'iniciante',
                descricao: 'Alimento proteico',
                video: 'carne'
            },
            {
                id: 23,
                portugues: 'FRUTA',
                libras: 'Mão em concha girando no punho',
                categoria: 'comida',
                icone: 'apple-whole',
                nivel: 'iniciante',
                descricao: 'Alimento natural',
                video: 'fruta'
            },
            {
                id: 24,
                portugues: 'COMER',
                libras: 'Mão fechada levando à boca várias vezes',
                categoria: 'comida',
                icone: 'utensils',
                nivel: 'iniciante',
                descricao: 'Ação de alimentar-se',
                video: 'comer'
            },
            
            // ============ CORES ============
            {
                id: 25,
                portugues: 'VERMELHO',
                libras: 'Dedo indicador no lábio inferior puxando para baixo',
                categoria: 'cores',
                icone: 'palette',
                nivel: 'iniciante',
                descricao: 'Cor primária',
                video: 'vermelho'
            },
            {
                id: 26,
                portugues: 'AZUL',
                libras: 'Mão com dedos juntos balançando no ar',
                categoria: 'cores',
                icone: 'palette',
                nivel: 'iniciante',
                descricao: 'Cor do céu',
                video: 'azul'
            },
            {
                id: 27,
                portugues: 'VERDE',
                libras: 'Mão com dedos abertos girando no pulso',
                categoria: 'cores',
                icone: 'palette',
                nivel: 'iniciante',
                descricao: 'Cor da natureza',
                video: 'verde'
            },
            {
                id: 28,
                portugues: 'AMARELO',
                libras: 'Mão com letra "Y" girando',
                categoria: 'cores',
                icone: 'palette',
                nivel: 'iniciante',
                descricao: 'Cor do sol',
                video: 'amarelo'
            },
            {
                id: 29,
                portugues: 'PRETO',
                libras: 'Dedo indicador passando na sobrancelha',
                categoria: 'cores',
                icone: 'palette',
                nivel: 'iniciante',
                descricao: 'Ausência de cor',
                video: 'preto'
            },
            {
                id: 30,
                portugues: 'BRANCO',
                libras: 'Mão aberta puxando do peito para frente',
                categoria: 'cores',
                icone: 'palette',
                nivel: 'iniciante',
                descricao: 'Presença de todas as cores',
                video: 'branco'
            },
            
            // ============ VERBOS ============
            {
                id: 31,
                portugues: 'AMAR',
                libras: 'Mão fechada com polegar e indicador estendidos cruzando no peito',
                categoria: 'verbos',
                icone: 'heart',
                nivel: 'iniciante',
                descricao: 'Sentimento profundo',
                video: 'amar'
            },
            {
                id: 32,
                portugues: 'ESTUDAR',
                libras: 'Mãos abertas uma sobre a outra, afastando e aproximando',
                categoria: 'verbos',
                icone: 'book',
                nivel: 'iniciante',
                descricao: 'Ação de aprender',
                video: 'estudar'
            },
            {
                id: 33,
                portugues: 'TRABALHAR',
                libras: 'Punho batendo na palma da outra mão',
                categoria: 'verbos',
                icone: 'briefcase',
                nivel: 'iniciante',
                descricao: 'Exercer atividade laboral',
                video: 'trabalhar'
            },
            {
                id: 34,
                portugues: 'DORMIR',
                libras: 'Mão plana na lateral do rosto, inclinando a cabeça',
                categoria: 'verbos',
                icone: 'bed',
                nivel: 'iniciante',
                descricao: 'Ação de repousar',
                video: 'dormir'
            },
            {
                id: 35,
                portugues: 'FALAR',
                libras: 'Dedos em "L" saindo da boca',
                categoria: 'verbos',
                icone: 'comment',
                nivel: 'iniciante',
                descricao: 'Comunicar-se verbalmente',
                video: 'falar'
            },
            {
                id: 36,
                portugues: 'ENTENDER',
                libras: 'Dedo indicador na testa, virando a mão',
                categoria: 'verbos',
                icone: 'lightbulb',
                nivel: 'iniciante',
                descricao: 'Compreender algo',
                video: 'entender'
            },
            
            // ============ NÚMEROS ============
            {
                id: 37,
                portugues: 'UM',
                libras: 'Dedo indicador estendido',
                categoria: 'numeros',
                icone: '1',
                nivel: 'iniciante',
                descricao: 'Primeiro número',
                video: 'um'
            },
            {
                id: 38,
                portugues: 'DOIS',
                libras: 'Dedos indicador e médio estendidos',
                categoria: 'numeros',
                icone: '2',
                nivel: 'iniciante',
                descricao: 'Segundo número',
                video: 'dois'
            },
            {
                id: 39,
                portugues: 'TRÊS',
                libras: 'Dedos polegar, indicador e médio estendidos',
                categoria: 'numeros',
                icone: '3',
                nivel: 'iniciante',
                descricao: 'Terceiro número',
                video: 'tres'
            },
            {
                id: 40,
                portugues: 'DEZ',
                libras: 'Mão fechada com polegar cruzando os dedos',
                categoria: 'numeros',
                icone: '10',
                nivel: 'iniciante',
                descricao: 'Base decimal',
                video: 'dez'
            },
            
            // ============ EMERGÊNCIA ============
            {
                id: 41,
                portugues: 'AJUDA',
                libras: 'Mão espalmada batendo no peito',
                categoria: 'emergencia',
                icone: 'hands-helping',
                nivel: 'intermediario',
                descricao: 'Pedido de socorro',
                video: 'ajuda',
                importante: true
            },
            {
                id: 42,
                portugues: 'MÉDICO',
                libras: 'Dedo médio no pulso (como tomando pulso)',
                categoria: 'emergencia',
                icone: 'user-md',
                nivel: 'intermediario',
                descricao: 'Profissional da saúde',
                video: 'medico',
                importante: true
            },
            {
                id: 43,
                portugues: 'HOSPITAL',
                libras: 'Letra "H" sobre o braço',
                categoria: 'emergencia',
                icone: 'hospital',
                nivel: 'intermediario',
                descricao: 'Instituição de saúde',
                video: 'hospital',
                importante: true
            },
            {
                id: 44,
                portugues: 'DOR',
                libras: 'Dedos indicador e médio pressionando o local',
                categoria: 'emergencia',
                icone: 'head-side-virus',
                nivel: 'intermediario',
                descricao: 'Sensação desagradável',
                video: 'dor',
                importante: true
            }
        ];
    }
    
    // ==========================================================================
    // DICIONÁRIO INTERATIVO
    // ==========================================================================
    
    initializeDictionary() {
        const searchInput = document.getElementById('dictionary-search');
        const searchBtn = document.getElementById('search-btn');
        const categoryBtns = document.querySelectorAll('.category-btn');
        const voiceSearchBtn = document.getElementById('voice-search-btn');
        const loadMoreBtn = document.getElementById('load-more');
        
        // Função de busca
        const performSearch = () => {
            this.searchTerm = searchInput.value.toLowerCase().trim();
            this.currentPage = 1;
            this.displayDictionaryResults();
        };
        
        // Event listeners
        if (searchInput) {
            searchInput.addEventListener('input', performSearch);
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') performSearch();
            });
        }
        
        if (searchBtn) {
            searchBtn.addEventListener('click', performSearch);
        }
        
        if (voiceSearchBtn) {
            voiceSearchBtn.addEventListener('click', () => this.startVoiceSearch());
        }
        
        // Categorias
        categoryBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Atualizar botões ativos
                categoryBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // Atualizar categoria
                this.currentCategory = btn.dataset.category;
                this.currentPage = 1;
                
                // Realizar busca
                performSearch();
                
                // Anunciar para leitor de tela
                const categoryName = this.getCategoryName(this.currentCategory);
                this.announceToScreenReader(`Categoria selecionada: ${categoryName}`);
            });
        });
        
        // Carregar mais
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', () => {
                this.currentPage++;
                this.displayDictionaryResults(true);
            });
        }
        
        // Carregar resultados iniciais
        this.displayDictionaryResults();
    }
    
    displayDictionaryResults(append = false) {
        const resultsContainer = document.getElementById('dictionary-results');
        const resultsInfo = document.getElementById('results-info');
        const resultsCount = document.getElementById('results-count');
        const loadMoreBtn = document.getElementById('load-more');
        
        if (!resultsContainer) return;
        
        // Filtrar resultados
        let filteredData = this.filterDictionaryData();
        
        // Informações
        const totalResults = filteredData.length;
        const startIndex = 0;
        const endIndex = Math.min(startIndex + (this.currentPage * this.itemsPerPage), totalResults);
        const currentResults = filteredData.slice(startIndex, endIndex);
        
        // Atualizar contador
        if (resultsCount) {
            resultsCount.textContent = currentResults.length;
        }
        
        if (resultsInfo) {
            resultsInfo.textContent = `Mostrando ${currentResults.length} de ${totalResults} sinais`;
        }
        
        // Limpar ou manter resultados anteriores
        if (!append) {
            resultsContainer.innerHTML = '';
            
            if (currentResults.length === 0) {
                this.showNoResults();
                if (loadMoreBtn) loadMoreBtn.style.display = 'none';
                return;
            }
        }
        
        // Adicionar resultados
        currentResults.forEach(item => {
            const itemElement = this.createDictionaryItem(item);
            resultsContainer.appendChild(itemElement);
        });
        
        // Mostrar/ocultar botão "Carregar mais"
        if (loadMoreBtn) {
            if (endIndex < totalResults) {
                loadMoreBtn.style.display = 'inline-flex';
            } else {
                loadMoreBtn.style.display = 'none';
            }
        }
        
        // Adicionar animação
        this.animateResults();
    }
    
    filterDictionaryData() {
        return this.dictionary.filter(item => {
            // Filtro por categoria
            const matchesCategory = this.currentCategory === 'all' || 
                                  item.categoria === this.currentCategory;
            
            // Filtro por busca
            const matchesSearch = !this.searchTerm || 
                                 item.portugues.toLowerCase().includes(this.searchTerm) ||
                                 item.libras.toLowerCase().includes(this.searchTerm) ||
                                 item.descricao.toLowerCase().includes(this.searchTerm);
            
            return matchesCategory && matchesSearch;
        });
    }
    
    createDictionaryItem(item) {
        const div = document.createElement('div');
        div.className = 'dictionary-item fade-in';
        div.dataset.id = item.id;
        
        // Verificar se o sinal foi aprendido
        const isLearned = this.userProgress.learnedSigns.includes(item.id);
        const learnedClass = isLearned ? 'learned' : '';
        
        // Mapear ícones Font Awesome para sinais
        const iconMap = {
            'hand-wave': 'fas fa-hand-paper',
            'sun': 'fas fa-sun',
            'moon': 'fas fa-moon',
            'hand-heart': 'fas fa-hand-holding-heart',
            'hands': 'fas fa-hands',
            'hand-praying': 'fas fa-praying-hands',
            'person-walking': 'fas fa-person-walking',
            'female': 'fas fa-female',
            'male': 'fas fa-male',
            'child': 'fas fa-child',
            'user-friends': 'fas fa-user-friends',
            'users': 'fas fa-users',
            'glass-water': 'fas fa-glass-water',
            'bread-slice': 'fas fa-bread-slice',
            'mug-hot': 'fas fa-mug-hot',
            'bowl-rice': 'fas fa-bowl-rice',
            'seedling': 'fas fa-seedling',
            'drumstick-bite': 'fas fa-drumstick-bite',
            'apple-whole': 'fas fa-apple-whole',
            'utensils': 'fas fa-utensils',
            'palette': 'fas fa-palette',
            'heart': 'fas fa-heart',
            'book': 'fas fa-book',
            'briefcase': 'fas fa-briefcase',
            'bed': 'fas fa-bed',
            'comment': 'fas fa-comment',
            'lightbulb': 'fas fa-lightbulb',
            '1': 'fas fa-1',
            '2': 'fas fa-2',
            '3': 'fas fa-3',
            '10': 'fas fa-1 0',
            'hands-helping': 'fas fa-hands-helping',
            'user-md': 'fas fa-user-md',
            'hospital': 'fas fa-hospital',
            'head-side-virus': 'fas fa-head-side-virus'
        };
        
        const iconClass = iconMap[item.icone] || 'fas fa-hands';
        
        div.innerHTML = `
            <div class="sign-display ${learnedClass}">
                <i class="${iconClass}"></i>
                ${isLearned ? '<div class="learned-badge"><i class="fas fa-check"></i></div>' : ''}
            </div>
            <h4>${item.portugues}</h4>
            <p class="sign-description">${item.libras}</p>
            <div class="sign-meta">
                <span class="sign-category">${this.getCategoryName(item.categoria)}</span>
                <span class="sign-level ${item.nivel}">${item.nivel}</span>
            </div>
            <div class="sign-actions">
                <button class="btn-small btn-view-sign" data-id="${item.id}">
                    <i class="fas fa-play-circle"></i> Ver Sinal
                </button>
                <button class="btn-small btn-learn-sign ${isLearned ? 'btn-secondary' : 'btn-outline'}" data-id="${item.id}">
                    ${isLearned ? '<i class="fas fa-check"></i> Aprendido' : '<i class="fas fa-book"></i> Aprender'}
                </button>
            </div>
            ${item.importante ? '<div class="important-badge"><i class="fas fa-star"></i> Importante</div>' : ''}
        `;
        
        return div;
    }
    
    showNoResults() {
        const resultsContainer = document.getElementById('dictionary-results');
        if (!resultsContainer) return;
        
        resultsContainer.innerHTML = `
            <div class="no-results">
                <div class="no-results-icon">
                    <i class="fas fa-search"></i>
                </div>
                <h3>Nenhum sinal encontrado</h3>
                <p>Tente buscar com outras palavras ou verifique a categoria selecionada.</p>
                <button class="btn" onclick="librasAcademy.resetSearch()">
                    <i class="fas fa-undo"></i> Limpar Busca
                </button>
            </div>
        `;
    }
    
    animateResults() {
        // Animação de entrada dos resultados
        const items = document.querySelectorAll('.dictionary-item');
        items.forEach((item, index) => {
            item.style.animationDelay = `${index * 0.05}s`;
        });
    }
    
    // ==========================================================================
    // SISTEMA DE DESAFIOS
    // ==========================================================================
    
    initializeChallenges() {
        const startChallengeBtn = document.getElementById('start-challenge');
        const nextQuestionBtn = document.getElementById('next-question');
        const hintBtn = document.getElementById('hint-btn');
        
        if (startChallengeBtn) {
            startChallengeBtn.addEventListener('click', () => this.startNewChallenge());
        }
        
        if (nextQuestionBtn) {
            nextQuestionBtn.addEventListener('click', () => this.nextQuestion());
        }
        
        if (hintBtn) {
            hintBtn.addEventListener('click', () => this.showHint());
        }
        
        // Carregar desafios
        this.prepareChallengeQuestions();
    }
    
    prepareChallengeQuestions() {
        // Selecionar 5 sinais aleatórios para o desafio
        const availableSigns = this.dictionary.filter(sign => 
            !this.userProgress.learnedSigns.includes(sign.id)
        );
        
        // Se não houver sinais não aprendidos, usar todos
        const sourceSigns = availableSigns.length > 0 ? availableSigns : this.dictionary;
        
        // Selecionar 5 sinais aleatórios
        const selectedSigns = [];
        const usedIndices = new Set();
        
        while (selectedSigns.length < 5 && selectedSigns.length < sourceSigns.length) {
            const randomIndex = Math.floor(Math.random() * sourceSigns.length);
            
            if (!usedIndices.has(randomIndex)) {
                selectedSigns.push(sourceSigns[randomIndex]);
                usedIndices.add(randomIndex);
            }
        }
        
        // Preparar questões
        this.challengeQuestions = selectedSigns.map((sign, index) => {
            // Gerar opções incorretas
            const wrongOptions = this.dictionary
                .filter(item => item.id !== sign.id)
                .sort(() => Math.random() - 0.5)
                .slice(0, 3)
                .map(item => ({
                    portugues: item.portugues,
                    libras: item.libras,
                    correct: false
                }));
            
            // Opção correta
            const correctOption = {
                portugues: sign.portugues,
                libras: sign.libras,
                correct: true
            };
            
            // Combinar e embaralhar opções
            const options = [correctOption, ...wrongOptions]
                .sort(() => Math.random() - 0.5);
            
            return {
                id: index + 1,
                question: sign.portugues,
                sign: sign,
                correctAnswer: sign.portugues,
                options: options,
                hint: sign.descricao
            };
        });
    }
    
    startNewChallenge() {
        // Resetar estado
        this.challengeScore = 0;
        this.currentQuestionIndex = 0;
        this.timeLeft = 30;
        
        // Preparar novas questões
        this.prepareChallengeQuestions();
        
        // Mostrar tela do jogo
        document.getElementById('challenge-start').style.display = 'none';
        document.getElementById('challenge-game').style.display = 'block';
        
        // Atualizar UI
        this.updateScoreDisplay();
        this.updateTimerDisplay();
        this.showQuestion();
        
        // Iniciar timer
        this.startTimer();
        
        // Anunciar início do desafio
        this.announceToScreenReader('Desafio iniciado! Boa sorte!');
    }
    
    showQuestion() {
        if (this.currentQuestionIndex >= this.challengeQuestions.length) {
            this.endChallenge();
            return;
        }
        
        const question = this.challengeQuestions[this.currentQuestionIndex];
        const gameOptions = document.getElementById('game-options');
        const nextBtn = document.getElementById('next-question');
        const feedback = document.getElementById('game-feedback');
        const questionSign = document.getElementById('question-sign');
        const currentWord = document.getElementById('current-word');
        const questionCounter = document.getElementById('current-question');
        
        // Resetar estado
        feedback.innerHTML = '';
        feedback.style.display = 'none';
        nextBtn.style.display = 'none';
        
        // Atualizar contador
        if (questionCounter) {
            questionCounter.textContent = this.currentQuestionIndex + 1;
        }
        
        // Atualizar palavra
        if (currentWord) {
            currentWord.textContent = question.question;
        }
        
        // Mostrar animação do sinal
        if (questionSign) {
            questionSign.innerHTML = this.getSignAnimation(question.sign);
        }
        
        // Gerar opções
        gameOptions.innerHTML = question.options.map((option, index) => `
            <button class="game-option" 
                    data-correct="${option.correct}" 
                    data-answer="${option.portugues}"
                    onclick="librasAcademy.handleAnswer(this)">
                <div class="option-content">
                    <div class="option-number">${index + 1}</div>
                    <div class="option-text">${option.portugues}</div>
                </div>
            </button>
        `).join('');
        
        // Reiniciar timer
        this.timeLeft = 30;
        this.updateTimerDisplay();
    }
    
    getSignAnimation(sign) {
        // Em uma implementação real, aqui teríamos vídeos ou animações SVG
        // Por enquanto, usamos ícones animados
        
        const iconMap = {
            'cumprimentos': 'fas fa-hand-sparkles',
            'familia': 'fas fa-users',
            'comida': 'fas fa-utensils',
            'cores': 'fas fa-palette',
            'verbos': 'fas fa-running',
            'numeros': 'fas fa-sort-numeric-up',
            'emergencia': 'fas fa-first-aid'
        };
        
        const iconClass = iconMap[sign.categoria] || 'fas fa-hands';
        
        return `
            <div class="animated-sign">
                <div class="sign-icon">
                    <i class="${iconClass}"></i>
                </div>
                <div class="sign-preview">
                    <div class="hand left"></div>
                    <div class="hand right"></div>
                </div>
            </div>
        `;
    }
    
    startTimer() {
        if (this.timer) clearInterval(this.timer);
        
        this.timer = setInterval(() => {
            this.timeLeft--;
            this.updateTimerDisplay();
            
            if (this.timeLeft <= 0) {
                this.handleTimeOut();
            }
        }, 1000);
    }
    
    updateTimerDisplay() {
        const timerElement = document.getElementById('time-left');
        if (timerElement) {
            timerElement.textContent = this.timeLeft;
            
            // Mudar cor conforme o tempo diminui
            if (this.timeLeft <= 10) {
                timerElement.style.color = '#dc3545';
            } else if (this.timeLeft <= 20) {
                timerElement.style.color = '#ffc107';
            } else {
                timerElement.style.color = '#28a745';
            }
        }
    }
    
    handleTimeOut() {
        clearInterval(this.timer);
        
        const gameOptions = document.querySelectorAll('.game-option');
        const feedback = document.getElementById('game-feedback');
        const nextBtn = document.getElementById('next-question');
        
        // Desabilitar todas as opções
        gameOptions.forEach(opt => {
            opt.style.pointerEvents = 'none';
            if (opt.dataset.correct === 'true') {
                opt.classList.add('correct');
            }
        });
        
        // Mostrar feedback
        if (feedback) {
            feedback.style.display = 'block';
            feedback.innerHTML = `
                <div style="color: #dc3545;">
                    <i class="fas fa-clock"></i> Tempo esgotado!
                </div>
                <p style="margin-top: 0.5rem; color: #495057;">
                    O correto era: <strong>${this.getCurrentQuestion().correctAnswer}</strong>
                </p>
            `;
        }
        
        // Mostrar próximo botão
        if (nextBtn) {
            nextBtn.style.display = 'inline-flex';
        }
        
        // Anunciar para leitor de tela
        this.announceToScreenReader('Tempo esgotado!');
    }
    
    handleAnswer(selectedOption) {
        clearInterval(this.timer);
        
        const isCorrect = selectedOption.dataset.correct === 'true';
        const feedback = document.getElementById('game-feedback');
        const nextBtn = document.getElementById('next-question');
        const gamePoints = document.getElementById('game-points');
        const options = document.querySelectorAll('.game-option');
        
        // Desabilitar todas as opções
        options.forEach(opt => {
            opt.style.pointerEvents = 'none';
            if (opt.dataset.correct === 'true') {
                opt.classList.add('correct');
            } else if (opt === selectedOption && !isCorrect) {
                opt.classList.add('incorrect');
            }
        });
        
        // Atualizar pontuação
        if (isCorrect) {
            this.challengeScore++;
            
            // Bônus por tempo rápido
            if (this.timeLeft > 20) {
                this.challengeScore += 1; // Bônus extra
            }
            
            // Marcar sinal como aprendido
            const currentQuestion = this.getCurrentQuestion();
            this.markSignAsLearned(currentQuestion.sign.id);
            
            // Mostrar feedback positivo
            if (feedback) {
                feedback.style.display = 'block';
                feedback.innerHTML = `
                    <div style="color: #28a745;">
                        <i class="fas fa-check-circle"></i> Correto! +${this.timeLeft > 20 ? '2' : '1'} ponto${this.timeLeft > 20 ? 's' : ''}
                    </div>
                    <p style="margin-top: 0.5rem; color: #495057;">
                        ${currentQuestion.sign.libras}
                    </p>
                `;
            }
            
            // Efeito visual
            selectedOption.classList.add('correct');
            
            // Anunciar para leitor de tela
            this.announceToScreenReader('Resposta correta!');
            
        } else {
            // Mostrar feedback negativo
            const correctAnswer = this.getCurrentQuestion().correctAnswer;
            
            if (feedback) {
                feedback.style.display = 'block';
                feedback.innerHTML = `
                    <div style="color: #dc3545;">
                        <i class="fas fa-times-circle"></i> Resposta incorreta
                    </div>
                    <p style="margin-top: 0.5rem; color: #495057;">
                        O correto é: <strong>${correctAnswer}</strong><br>
                        ${this.getCurrentQuestion().sign.libras}
                    </p>
                `;
            }
            
            // Anunciar para leitor de tela
            this.announceToScreenReader('Resposta incorreta');
        }
        
        // Atualizar pontuação na tela
        if (gamePoints) {
            gamePoints.textContent = this.challengeScore;
        }
        
        this.updateScoreDisplay();
        
        // Mostrar próximo botão
        if (nextBtn) {
            nextBtn.style.display = 'inline-flex';
        }
    }
    
    showHint() {
        const currentQuestion = this.getCurrentQuestion();
        const feedback = document.getElementById('game-feedback');
        
        if (!feedback) return;
        
        feedback.style.display = 'block';
        feedback.innerHTML = `
            <div style="color: #17a2b8;">
                <i class="fas fa-lightbulb"></i> Dica
            </div>
            <p style="margin-top: 0.5rem; color: #495057;">
                ${currentQuestion.hint}
            </p>
        `;
        
        // Penalizar por usar dica
        this.timeLeft = Math.max(5, this.timeLeft - 5);
        this.updateTimerDisplay();
        
        // Anunciar para leitor de tela
        this.announceToScreenReader('Dica mostrada');
    }
    
    nextQuestion() {
        this.currentQuestionIndex++;
        this.timeLeft = 30;
        this.showQuestion();
        this.startTimer();
    }
    
    endChallenge() {
        clearInterval(this.timer);
        
        const challengeStart = document.getElementById('challenge-start');
        const challengeGame = document.getElementById('challenge-game');
        const currentScore = document.getElementById('current-score');
        const highScore = document.getElementById('high-score');
        
        if (challengeStart) challengeStart.style.display = 'block';
        if (challengeGame) challengeGame.style.display = 'none';
        
        // Calcular XP
        const xpEarned = this.challengeScore * 10;
        this.userProgress.xp += xpEarned;
        
        // Verificar level up
        const oldLevel = this.userProgress.level;
        this.userProgress.level = Math.floor(this.userProgress.xp / 1000) + 1;
        
        // Atualizar recorde
        if (this.challengeScore > (this.userProgress.highScore || 0)) {
            this.userProgress.highScore = this.challengeScore;
            if (highScore) highScore.textContent = this.challengeScore;
        }
        
        // Salvar progresso
        this.saveProgress();
        
        // Atualizar mensagem baseada na pontuação
        let message = '';
        let notificationType = 'info';
        
        if (this.challengeScore === 5) {
            message = '🎉 Excelente! Você acertou todas! +50XP';
            notificationType = 'success';
        } else if (this.challengeScore >= 3) {
            message = '👍 Bom trabalho! Continue praticando! +30XP';
            notificationType = 'success';
        } else {
            message = '💪 Continue estudando! Você vai melhorar! +10XP';
            notificationType = 'warning';
        }
        
        // Adicionar mensagem de level up
        if (this.userProgress.level > oldLevel) {
            message += ` 🚀 PARABÉNS! Você alcançou o nível ${this.userProgress.level}!`;
            notificationType = 'success';
        }
        
        // Atualizar interface
        if (currentScore) {
            currentScore.textContent = this.challengeScore;
        }
        
        // Mostrar notificação
        if (window.SoundBridge && window.SoundBridge.showNotification) {
            window.SoundBridge.showNotification(message, notificationType, 5000);
        }
        
        // Anunciar para leitor de tela
        this.announceToScreenReader(`Desafio concluído! Pontuação: ${this.challengeScore} de 5. ${message}`);
        
        // Atualizar progresso na UI
        this.updateProgressUI();
        
        // Preparar novo desafio
        this.prepareChallengeQuestions();
    }
    
    getCurrentQuestion() {
        return this.challengeQuestions[this.currentQuestionIndex];
    }
    
    updateScoreDisplay() {
        const scoreCount = document.getElementById('score-count');
        if (scoreCount) {
            scoreCount.textContent = this.challengeScore;
        }
    }
    
    // ==========================================================================
    // CULTURA SURDA
    // ==========================================================================
    
    initializeCulture() {
        const cultureBtns = document.querySelectorAll('.culture-nav-btn');
        
        cultureBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Atualizar botões ativos
                cultureBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // Mostrar conteúdo correspondente
                const tabId = btn.dataset.tab + '-content';
                this.showCultureTab(tabId);
            });
        });
    }
    
    showCultureTab(tabId) {
        // Esconder todas as abas
        document.querySelectorAll('.culture-content').forEach(tab => {
            tab.style.display = 'none';
        });
        
        // Mostrar aba selecionada
        const selectedTab = document.getElementById(tabId);
        if (selectedTab) {
            selectedTab.style.display = 'block';
            
            // Animação de entrada
            selectedTab.style.opacity = '0';
            selectedTab.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                selectedTab.style.opacity = '1';
                selectedTab.style.transform = 'translateY(0)';
                selectedTab.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            }, 10);
        }
    }
    
    // ==========================================================================
    // SISTEMA DE PROGRESSO
    // ==========================================================================
    
    initializeProgress() {
        // Verificar streak diário
        this.checkDailyStreak();
        
        // Atualizar estatísticas
        this.updateStatistics();
    }
    
    checkDailyStreak() {
        const today = new Date().toDateString();
        const lastPractice = this.userProgress.lastPractice;
        
        if (lastPractice) {
            const lastDate = new Date(lastPractice);
            const daysDiff = Math.floor((new Date(today) - lastDate) / (1000 * 60 * 60 * 24));
            
            if (daysDiff === 1) {
                // Streak continua
                this.userProgress.dailyStreak++;
            } else if (daysDiff > 1) {
                // Streak quebrado
                this.userProgress.dailyStreak = 1;
            }
            // Se for o mesmo dia, mantém o streak
        } else {
            // Primeira prática
            this.userProgress.dailyStreak = 1;
        }
        
        // Atualizar data da última prática
        this.userProgress.lastPractice = new Date().toISOString();
        this.saveProgress();
    }
    
    markSignAsLearned(signId) {
        if (!this.userProgress.learnedSigns.includes(signId)) {
            this.userProgress.learnedSigns.push(signId);
            
            // Adicionar XP
            this.userProgress.xp += 5;
            
            // Verificar level up
            const oldLevel = this.userProgress.level;
            this.userProgress.level = Math.floor(this.userProgress.xp / 1000) + 1;
            
            // Salvar progresso
            this.saveProgress();
            
            // Notificar se subiu de nível
            if (this.userProgress.level > oldLevel) {
                this.showLevelUpNotification();
            }
            
            return true;
        }
        return false;
    }
    
    saveProgress() {
        localStorage.setItem('librasProgress', JSON.stringify(this.userProgress));
        this.updateProgressUI();
    }
    
    updateProgressUI() {
        // Elementos de progresso
        const levelElement = document.getElementById('user-level');
        const xpElement = document.getElementById('user-xp');
        const progressText = document.getElementById('progress-text');
        const progressBar = document.querySelector('.progress-bar');
        
        if (levelElement) {
            levelElement.textContent = this.userProgress.level;
        }
        
        if (xpElement) {
            xpElement.textContent = this.userProgress.xp;
        }
        
        // Calcular porcentagem para o próximo nível
        const currentLevel = this.userProgress.level;
        const xpForCurrentLevel = (currentLevel - 1) * 1000;
        const xpForNextLevel = currentLevel * 1000;
        const xpInLevel = this.userProgress.xp - xpForCurrentLevel;
        const progressPercent = Math.min(100, (xpInLevel / (xpForNextLevel - xpForCurrentLevel)) * 100);
        
        if (progressText) {
            progressText.textContent = `${Math.round(progressPercent)}%`;
        }
        
        if (progressBar) {
            progressBar.style.strokeDashoffset = 175.93 - (175.93 * progressPercent) / 100;
        }
        
        // Atualizar estatísticas
        this.updateStatistics();
    }
    
    updateStatistics() {
        const stats = {
            learnedSigns: this.userProgress.learnedSigns.length,
            totalSigns: this.dictionary.length,
            dailyStreak: this.userProgress.dailyStreak,
            completionRate: Math.round((this.userProgress.learnedSigns.length / this.dictionary.length) * 100)
        };
        
        // Atualizar elementos de estatística se existirem
        const statsElements = {
            'learned-signs': stats.learnedSigns,
            'total-signs': stats.totalSigns,
            'completion-rate': `${stats.completionRate}%`,
            'daily-streak': `${stats.dailyStreak} dias`
        };
        
        Object.entries(statsElements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
            }
        });
    }
    
    showLevelUpNotification() {
        const message = `🎉 PARABÉNS! Você alcançou o nível ${this.userProgress.level}!`;
        
        if (window.SoundBridge && window.SoundBridge.showNotification) {
            window.SoundBridge.showNotification(message, 'success', 5000);
        }
        
        this.announceToScreenReader(message);
    }
    
    // ==========================================================================
    // FUNÇÕES AUXILIARES
    // ==========================================================================
    
    getCategoryName(category) {
        const categories = {
            'all': 'Todos',
            'cumprimentos': 'Cumprimentos',
            'familia': 'Família',
            'comida': 'Alimentos',
            'cores': 'Cores',
            'verbos': 'Verbos',
            'numeros': 'Números',
            'emergencia': 'Emergência'
        };
        return categories[category] || category;
    }
    
    startVoiceSearch() {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            this.announceToScreenReader('Reconhecimento de voz não suportado');
            return;
        }
        
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        
        recognition.lang = 'pt-BR';
        recognition.interimResults = false;
        
        recognition.onstart = () => {
            this.announceToScreenReader('Ouvindo...');
        };
        
        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            const searchInput = document.getElementById('dictionary-search');
            
            if (searchInput) {
                searchInput.value = transcript;
                searchInput.dispatchEvent(new Event('input'));
            }
            
            this.announceToScreenReader(`Buscando por: ${transcript}`);
        };
        
        recognition.onerror = (event) => {
            console.error('Erro no reconhecimento de voz:', event.error);
            this.announceToScreenReader('Erro no reconhecimento de voz');
        };
        
        recognition.start();
    }
    
    announceToScreenReader(message) {
        if (window.SoundBridge && window.SoundBridge.announceToScreenReader) {
            window.SoundBridge.announceToScreenReader(message);
        } else {
            // Fallback
            const liveRegion = document.querySelector('[aria-live]');
            if (liveRegion) {
                liveRegion.textContent = message;
                setTimeout(() => {
                    liveRegion.textContent = '';
                }, 1000);
            }
        }
    }
    
    resetSearch() {
        const searchInput = document.getElementById('dictionary-search');
        if (searchInput) {
            searchInput.value = '';
            searchInput.dispatchEvent(new Event('input'));
        }
        
        const categoryBtns = document.querySelectorAll('.category-btn');
        categoryBtns.forEach(btn => {
            if (btn.dataset.category === 'all') {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        
        this.currentCategory = 'all';
        this.searchTerm = '';
        this.currentPage = 1;
        this.displayDictionaryResults();
    }
    
    playSignVideo(signId) {
        // Em uma implementação real, reproduziria um vídeo
        const sign = this.dictionary.find(s => s.id == signId);
        if (sign) {
            const message = `Demonstração do sinal: ${sign.portugues}. ${sign.libras}`;
            
            if (window.SoundBridge && window.SoundBridge.showNotification) {
                window.SoundBridge.showNotification(message, 'info', 3000);
            }
            
            this.announceToScreenReader(message);
        }
    }
    
    // ==========================================================================
    // EVENTOS GLOBAIS
    // ==========================================================================
    
    initializeEvents() {
        // Delegar eventos para os botões dinâmicos
        document.addEventListener('click', (e) => {
            // Botão "Ver Sinal"
            if (e.target.closest('.btn-view-sign')) {
                const btn = e.target.closest('.btn-view-sign');
                const signId = btn.dataset.id;
                this.playSignVideo(signId);
            }
            
            // Botão "Aprender"
            if (e.target.closest('.btn-learn-sign')) {
                const btn = e.target.closest('.btn-learn-sign');
                const signId = btn.dataset.id;
                this.toggleLearnSign(signId, btn);
            }
        });
    }
    
    toggleLearnSign(signId, button) {
        const sign = this.dictionary.find(s => s.id == signId);
        if (!sign) return;
        
        const learned = this.markSignAsLearned(signId);
        
        if (learned) {
            // Atualizar botão
            button.innerHTML = '<i class="fas fa-check"></i> Aprendido';
            button.classList.remove('btn-outline');
            button.classList.add('btn-secondary');
            
            // Atualizar card
            const card = button.closest('.dictionary-item');
            if (card) {
                const signDisplay = card.querySelector('.sign-display');
                if (signDisplay) {
                    signDisplay.classList.add('learned');
                    
                    // Adicionar badge
                    if (!signDisplay.querySelector('.learned-badge')) {
                        const badge = document.createElement('div');
                        badge.className = 'learned-badge';
                        badge.innerHTML = '<i class="fas fa-check"></i>';
                        signDisplay.appendChild(badge);
                    }
                }
            }
            
            // Feedback
            const message = `Sinal "${sign.portugues}" aprendido! +5XP`;
            if (window.SoundBridge && window.SoundBridge.showNotification) {
                window.SoundBridge.showNotification(message, 'success');
            }
            
            this.announceToScreenReader(message);
            
        } else {
            // Já estava aprendido
            if (window.SoundBridge && window.SoundBridge.showNotification) {
                window.SoundBridge.showNotification(`Você já aprendeu o sinal "${sign.portugues}"`, 'info');
            }
        }
    }
}

// Inicializar quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    // Adicionar estilos CSS específicos para a academia
    const academyStyles = `
        /* Estilos para a Academia de Libras */
        
        .dictionary-item {
            position: relative;
            transition: all 0.3s ease;
        }
        
        .dictionary-item:hover {
            transform: translateY(-5px);
            box-shadow: 0 10px 20px rgba(0,0,0,0.1);
        }
        
        .sign-display {
            position: relative;
            width: 80px;
            height: 80px;
            margin: 0 auto 1rem;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 2rem;
        }
        
        .sign-display.learned {
            background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
        }
        
        .learned-badge {
            position: absolute;
            top: -5px;
            right: -5px;
            width: 24px;
            height: 24px;
            background: #28a745;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 0.8rem;
            border: 2px solid white;
        }
        
        .sign-meta {
            display: flex;
            justify-content: space-between;
            margin: 0.5rem 0;
        }
        
        .sign-category {
            background: #e9ecef;
            color: #495057;
            padding: 0.25rem 0.75rem;
            border-radius: 15px;
            font-size: 0.8rem;
        }
        
        .sign-level {
            padding: 0.25rem 0.75rem;
            border-radius: 15px;
            font-size: 0.8rem;
            font-weight: 600;
        }
        
        .sign-level.iniciante {
            background: #d4edda;
            color: #155724;
        }
        
        .sign-level.intermediario {
            background: #fff3cd;
            color: #856404;
        }
        
        .sign-level.avancado {
            background: #f8d7da;
            color: #721c24;
        }
        
        .sign-actions {
            display: flex;
            gap: 0.5rem;
            margin-top: 1rem;
        }
        
        .important-badge {
            position: absolute;
            top: 10px;
            right: 10px;
            background: #ffc107;
            color: #856404;
            padding: 0.25rem 0.5rem;
            border-radius: 4px;
            font-size: 0.7rem;
            font-weight: 600;
        }
        
        .no-results {
            grid-column: 1 / -1;
            text-align: center;
            padding: 3rem;
            background: white;
            border-radius: 12px;
            border: 2px dashed #dee2e6;
        }
        
        .no-results-icon {
            font-size: 3rem;
            color: #6c757d;
            margin-bottom: 1rem;
        }
        
        /* Estilos para o jogo */
        .game-option {
            position: relative;
            transition: all 0.3s ease;
        }
        
        .game-option:hover:not(:disabled) {
            transform: scale(1.02);
        }
        
        .option-content {
            display: flex;
            align-items: center;
            gap: 1rem;
        }
        
        .option-number {
            width: 30px;
            height: 30px;
            background: #e9ecef;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 600;
            color: #495057;
        }
        
        .game-option.correct .option-number {
            background: #28a745;
            color: white;
        }
        
        .game-option.incorrect .option-number {
            background: #dc3545;
            color: white;
        }
        
        .animated-sign {
            position: relative;
            width: 120px;
            height: 120px;
            margin: 0 auto;
        }
        
        .sign-icon {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: 3rem;
            color: #667eea;
            z-index: 2;
        }
        
        .sign-preview {
            position: relative;
            width: 100%;
            height: 100%;
        }
        
        .hand {
            position: absolute;
            width: 40px;
            height: 60px;
            background: #ffd166;
            border-radius: 50% 50% 0 0;
        }
        
        .hand.left {
            left: 20px;
            top: 30px;
            transform: rotate(45deg);
            animation: leftWave 2s infinite ease-in-out;
        }
        
        .hand.right {
            right: 20px;
            top: 30px;
            transform: rotate(-45deg);
            animation: rightWave 2s infinite ease-in-out;
            animation-delay: 1s;
        }
        
        @keyframes leftWave {
            0%, 100% { transform: rotate(45deg) translateY(0); }
            50% { transform: rotate(45deg) translateY(-15px); }
        }
        
        @keyframes rightWave {
            0%, 100% { transform: rotate(-45deg) translateY(0); }
            50% { transform: rotate(-45deg) translateY(-15px); }
        }
        
        /* Animações */
        @keyframes correctAnswer {
            0% { transform: scale(1); }
            50% { transform: scale(1.05); }
            100% { transform: scale(1); }
        }
        
        @keyframes incorrectAnswer {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-5px); }
            75% { transform: translateX(5px); }
        }
        
        .game-option.correct {
            animation: correctAnswer 0.5s;
        }
        
        .game-option.incorrect {
            animation: incorrectAnswer 0.5s;
        }
        
        /* Responsividade */
        @media (max-width: 768px) {
            .dictionary-results {
                grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
            }
            
            .sign-actions {
                flex-direction: column;
            }
            
            .game-options {
                grid-template-columns: 1fr;
            }
        }
        
        @media (max-width: 480px) {
            .dictionary-results {
                grid-template-columns: 1fr;
            }
        }
    `;
    
    const styleSheet = document.createElement('style');
    styleSheet.textContent = academyStyles;
    document.head.appendChild(styleSheet);
    
    // Inicializar a Academia
    window.librasAcademy = new LibrasAcademy();
});