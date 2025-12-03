// ==========================================================================
// SOUNDBRIDGE - SISTEMA PRINCIPAL
// ==========================================================================

// Configurações globais
const SoundBridge = {
    // Configurações do usuário
    user: {
        isLoggedIn: false,
        preferences: {
            highContrast: localStorage.getItem('highContrast') === 'true',
            fontSize: localStorage.getItem('fontSize') || '16px',
            language: localStorage.getItem('language') || 'pt-BR',
            notifications: true,
            soundAlerts: true,
            vibration: true
        }
    },
    
    // Estado do sistema
    state: {
        alertSystemActive: false,
        voiceRecognitionActive: false,
        currentPage: 'home',
        academyProgress: JSON.parse(localStorage.getItem('academyProgress')) || {
            level: 1,
            xp: 0,
            completedChallenges: [],
            learnedSigns: []
        }
    },
    
    // Inicialização
    init() {
        console.log('🚀 SoundBridge iniciando...');
        
        // Inicializar todos os módulos
        this.initAccessibility();
        this.initNavigation();
        this.initModals();
        this.initAnimations();
        this.initBlog();
        this.initAlertSystem();
        this.initDatabase();
        this.initVoiceAssistant();
        this.initNotifications();
        
        // Carregar preferências
        this.loadUserPreferences();
        
        // Verificar suporte do navegador
        this.checkBrowserSupport();
        
        // Atualizar interface
        this.updateUI();
        
        console.log('✅ SoundBridge inicializado com sucesso!');
    },
    
    // ==========================================================================
    // MÓDULO DE ACESSIBILIDADE
    // ==========================================================================
    
    initAccessibility() {
        console.log('🔧 Inicializando acessibilidade...');
        
        // Elementos de controle
        const elements = {
            contrast: ['contrast-toggle', 'mobile-contrast-toggle'],
            fontIncrease: ['font-increase', 'mobile-font-increase'],
            fontDecrease: ['font-decrease', 'mobile-font-decrease'],
            voiceAssistant: ['voice-assistant']
        };
        
        // Alternar contraste
        elements.contrast.forEach(id => {
            const btn = document.getElementById(id);
            if (btn) {
                btn.addEventListener('click', () => this.toggleContrast());
            }
        });
        
        // Aumentar fonte
        elements.fontIncrease.forEach(id => {
            const btn = document.getElementById(id);
            if (btn) {
                btn.addEventListener('click', () => this.adjustFontSize(1));
            }
        });
        
        // Diminuir fonte
        elements.fontDecrease.forEach(id => {
            const btn = document.getElementById(id);
            if (btn) {
                btn.addEventListener('click', () => this.adjustFontSize(-1));
            }
        });
        
        // Assistente de voz
        elements.voiceAssistant.forEach(id => {
            const btn = document.getElementById(id);
            if (btn) {
                btn.addEventListener('click', () => this.toggleVoiceAssistant());
            }
        });
        
        // Aplicar configurações salvas
        this.applySavedAccessibility();
        
        // Suporte a leitor de tela
        this.initScreenReaderSupport();
    },
    
    toggleContrast() {
        this.user.preferences.highContrast = !this.user.preferences.highContrast;
        document.body.classList.toggle('high-contrast', this.user.preferences.highContrast);
        localStorage.setItem('highContrast', this.user.preferences.highContrast);
        
        // Feedback
        this.showNotification(
            this.user.preferences.highContrast ? 'Contraste alto ativado' : 'Contraste alto desativado',
            'info'
        );
    },
    
    adjustFontSize(delta) {
        const currentSize = parseFloat(getComputedStyle(document.body).fontSize);
        const newSize = currentSize + delta;
        
        if (newSize >= 12 && newSize <= 24) {
            document.body.style.fontSize = newSize + 'px';
            this.user.preferences.fontSize = newSize + 'px';
            localStorage.setItem('fontSize', this.user.preferences.fontSize);
            
            // Feedback
            this.showNotification(`Tamanho da fonte: ${newSize}px`, 'info');
        }
    },
    
    applySavedAccessibility() {
        // Contraste
        if (this.user.preferences.highContrast) {
            document.body.classList.add('high-contrast');
        }
        
        // Tamanho da fonte
        if (this.user.preferences.fontSize) {
            document.body.style.fontSize = this.user.preferences.fontSize;
        }
    },
    
    initScreenReaderSupport() {
        // Adicionar atributos ARIA dinamicamente
        document.querySelectorAll('button, a').forEach(element => {
            if (!element.hasAttribute('aria-label')) {
                const text = element.textContent.trim() || element.getAttribute('title') || '';
                if (text) {
                    element.setAttribute('aria-label', text);
                }
            }
        });
        
        // Anúncios para leitor de tela
        const liveRegion = document.createElement('div');
        liveRegion.setAttribute('aria-live', 'polite');
        liveRegion.setAttribute('aria-atomic', 'true');
        liveRegion.className = 'sr-only';
        document.body.appendChild(liveRegion);
        
        this.liveRegion = liveRegion;
    },
    
    announceToScreenReader(message) {
        if (this.liveRegion) {
            this.liveRegion.textContent = message;
            setTimeout(() => {
                this.liveRegion.textContent = '';
            }, 1000);
        }
    },
    
    // ==========================================================================
    // MÓDULO DE NAVEGAÇÃO
    // ==========================================================================
    
    initNavigation() {
        console.log('🧭 Inicializando navegação...');
        
        // Menu mobile
        const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
        const mobileMenu = document.getElementById('mobile-menu');
        
        if (mobileMenuToggle && mobileMenu) {
            mobileMenuToggle.addEventListener('click', () => {
                mobileMenu.classList.toggle('active');
                const icon = mobileMenuToggle.querySelector('i');
                
                if (mobileMenu.classList.contains('active')) {
                    icon.classList.remove('fa-bars');
                    icon.classList.add('fa-times');
                    mobileMenuToggle.setAttribute('aria-expanded', 'true');
                    mobileMenu.setAttribute('aria-hidden', 'false');
                } else {
                    icon.classList.remove('fa-times');
                    icon.classList.add('fa-bars');
                    mobileMenuToggle.setAttribute('aria-expanded', 'false');
                    mobileMenu.setAttribute('aria-hidden', 'true');
                }
            });
        }
        
        // Fechar menu ao clicar em links
        document.querySelectorAll('.mobile-nav-links a').forEach(link => {
            link.addEventListener('click', () => {
                if (mobileMenu) {
                    mobileMenu.classList.remove('active');
                    mobileMenuToggle.querySelector('i').classList.remove('fa-times');
                    mobileMenuToggle.querySelector('i').classList.add('fa-bars');
                    mobileMenuToggle.setAttribute('aria-expanded', 'false');
                    mobileMenu.setAttribute('aria-hidden', 'true');
                }
            });
        });
        
        // Smooth scroll para links internos
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                const href = this.getAttribute('href');
                
                if (href === '#' || href === '#!') return;
                
                e.preventDefault();
                
                const targetId = href;
                const targetElement = document.querySelector(targetId);
                
                if (targetElement) {
                    // Fechar menu mobile se aberto
                    if (mobileMenu && mobileMenu.classList.contains('active')) {
                        mobileMenu.classList.remove('active');
                        mobileMenuToggle.querySelector('i').classList.remove('fa-times');
                        mobileMenuToggle.querySelector('i').classList.add('fa-bars');
                    }
                    
                    // Scroll suave
                    const headerHeight = document.querySelector('header').offsetHeight;
                    const targetPosition = targetElement.offsetTop - headerHeight;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                    
                    // Atualizar URL sem recarregar
                    history.pushState(null, null, href);
                    
                    // Atualizar estado
                    SoundBridge.state.currentPage = targetId.substring(1);
                    
                    // Anunciar para leitor de tela
                    const pageName = this.textContent.trim() || 'Página';
                    SoundBridge.announceToScreenReader(`Navegando para: ${pageName}`);
                }
            });
        });
        
        // Navegação por teclado
        this.initKeyboardNavigation();
    },
    
    initKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            // Skip link com Shift + 1
            if (e.shiftKey && e.key === '1') {
                e.preventDefault();
                document.querySelector('.skip-link').focus();
            }
            
            // Fechar modais com Escape
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
            
            // Navegação entre seções com Ctrl + Setas
            if (e.ctrlKey) {
                const sections = Array.from(document.querySelectorAll('section[id]'));
                const currentSectionIndex = sections.findIndex(section => {
                    const rect = section.getBoundingClientRect();
                    return rect.top <= 100 && rect.bottom >= 100;
                });
                
                if (e.key === 'ArrowDown' && currentSectionIndex < sections.length - 1) {
                    e.preventDefault();
                    sections[currentSectionIndex + 1].scrollIntoView({ behavior: 'smooth' });
                }
                
                if (e.key === 'ArrowUp' && currentSectionIndex > 0) {
                    e.preventDefault();
                    sections[currentSectionIndex - 1].scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    },
    
    // ==========================================================================
    // MÓDULO DE MODAIS
    // ==========================================================================
    
    initModals() {
        console.log('🗨️ Inicializando modais...');
        
        // Elementos
        const modals = {
            login: document.getElementById('login-modal'),
            signup: document.getElementById('signup-modal')
        };
        
        const buttons = {
            login: ['login-btn', 'mobile-login-btn'],
            showSignup: 'show-signup'
        };
        
        // Abrir modal de login
        buttons.login.forEach(id => {
            const btn = document.getElementById(id);
            if (btn) {
                btn.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.openModal('login');
                });
            }
        });
        
        // Mostrar modal de cadastro
        const showSignupBtn = document.getElementById(buttons.showSignup);
        if (showSignupBtn) {
            showSignupBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.closeModal('login');
                this.openModal('signup');
            });
        }
        
        // Fechar modais
        document.querySelectorAll('.close').forEach(button => {
            button.addEventListener('click', () => {
                const modal = button.closest('.modal');
                if (modal) {
                    this.closeModal(modal.id.replace('-modal', ''));
                }
            });
        });
        
        // Fechar ao clicar fora
        window.addEventListener('click', (e) => {
            Object.keys(modals).forEach(modalName => {
                if (modals[modalName] && e.target === modals[modalName]) {
                    this.closeModal(modalName);
                }
            });
        });
        
        // Formulários
        this.initForms();
    },
    
    openModal(modalName) {
        const modal = document.getElementById(`${modalName}-modal`);
        if (modal) {
            modal.style.display = 'block';
            document.body.style.overflow = 'hidden';
            
            // Foco no primeiro elemento
            setTimeout(() => {
                const firstInput = modal.querySelector('input, button, select, textarea');
                if (firstInput) firstInput.focus();
            }, 100);
            
            // Anunciar para leitor de tela
            this.announceToScreenReader(`${modalName === 'login' ? 'Modal de login' : 'Modal de cadastro'} aberto`);
        }
    },
    
    closeModal(modalName) {
        const modal = document.getElementById(`${modalName}-modal`);
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = '';
            
            // Retornar foco ao botão que abriu o modal
            const triggerBtn = document.getElementById(`${modalName}-btn`) || 
                             document.getElementById(`mobile-${modalName}-btn`);
            if (triggerBtn) triggerBtn.focus();
        }
    },
    
    closeAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.style.display = 'none';
        });
        document.body.style.overflow = '';
    },
    
    initForms() {
        // Formulário de login
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const email = document.getElementById('email').value.trim();
                const password = document.getElementById('password').value.trim();
                
                // Validação básica
                if (!this.validateEmail(email)) {
                    this.showFormError('email', 'Por favor, insira um e-mail válido');
                    return;
                }
                
                if (password.length < 6) {
                    this.showFormError('password', 'A senha deve ter pelo menos 6 caracteres');
                    return;
                }
                
                // Simular login
                this.showLoading('login-form', 'Entrando...');
                
                try {
                    // Em uma implementação real, aqui faria uma requisição para o backend
                    await new Promise(resolve => setTimeout(resolve, 1500));
                    
                    this.user.isLoggedIn = true;
                    this.closeModal('login');
                    
                    // Atualizar UI
                    this.updateLoginUI(true);
                    
                    // Mostrar notificação
                    this.showNotification('Login realizado com sucesso!', 'success');
                    
                    // Anunciar para leitor de tela
                    this.announceToScreenReader('Login realizado com sucesso');
                    
                } catch (error) {
                    this.showFormError('general', 'Erro ao fazer login. Tente novamente.');
                } finally {
                    this.hideLoading('login-form');
                }
            });
        }
        
        // Formulário de cadastro
        const signupForm = document.getElementById('signup-form');
        if (signupForm) {
            signupForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const name = document.getElementById('signup-name').value.trim();
                const email = document.getElementById('signup-email').value.trim();
                const password = document.getElementById('signup-password').value.trim();
                const userType = document.getElementById('user-type').value;
                
                // Validação
                if (name.length < 3) {
                    this.showFormError('signup-name', 'Nome deve ter pelo menos 3 caracteres');
                    return;
                }
                
                if (!this.validateEmail(email)) {
                    this.showFormError('signup-email', 'Por favor, insira um e-mail válido');
                    return;
                }
                
                if (password.length < 8) {
                    this.showFormError('signup-password', 'A senha deve ter pelo menos 8 caracteres');
                    return;
                }
                
                if (!userType) {
                    this.showFormError('user-type', 'Por favor, selecione um tipo de usuário');
                    return;
                }
                
                // Simular cadastro
                this.showLoading('signup-form', 'Criando conta...');
                
                try {
                    await new Promise(resolve => setTimeout(resolve, 2000));
                    
                    // Salvar dados do usuário
                    const userData = {
                        name,
                        email,
                        userType,
                        createdAt: new Date().toISOString()
                    };
                    
                    localStorage.setItem('userData', JSON.stringify(userData));
                    
                    this.closeModal('signup');
                    
                    // Mostrar mensagem de sucesso
                    this.showNotification('Conta criada com sucesso! Bem-vindo ao SoundBridge!', 'success');
                    
                    // Anunciar para leitor de tela
                    this.announceToScreenReader('Conta criada com sucesso');
                    
                    // Auto login
                    this.user.isLoggedIn = true;
                    this.updateLoginUI(true);
                    
                } catch (error) {
                    this.showFormError('general', 'Erro ao criar conta. Tente novamente.');
                } finally {
                    this.hideLoading('signup-form');
                }
            });
        }
        
        // Toggle de visibilidade de senha
        const togglePasswordBtn = document.getElementById('toggle-password');
        if (togglePasswordBtn) {
            togglePasswordBtn.addEventListener('click', () => {
                const passwordInput = document.getElementById('password');
                const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
                passwordInput.setAttribute('type', type);
                
                const icon = togglePasswordBtn.querySelector('i');
                icon.classList.toggle('fa-eye');
                icon.classList.toggle('fa-eye-slash');
            });
        }
    },
    
    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    },
    
    showFormError(fieldId, message) {
        // Remover erros anteriores
        this.clearFormErrors();
        
        // Adicionar novo erro
        if (fieldId === 'general') {
            const form = document.activeElement.closest('form');
            const errorDiv = document.createElement('div');
            errorDiv.className = 'form-error';
            errorDiv.textContent = message;
            errorDiv.setAttribute('role', 'alert');
            form.prepend(errorDiv);
        } else {
            const field = document.getElementById(fieldId);
            if (field) {
                const errorDiv = document.createElement('div');
                errorDiv.className = 'field-error';
                errorDiv.textContent = message;
                errorDiv.setAttribute('role', 'alert');
                field.parentNode.appendChild(errorDiv);
                field.focus();
                field.classList.add('error');
            }
        }
    },
    
    clearFormErrors() {
        document.querySelectorAll('.form-error, .field-error').forEach(error => error.remove());
        document.querySelectorAll('.error').forEach(field => field.classList.remove('error'));
    },
    
    showLoading(formId, message) {
        const form = document.getElementById(formId);
        if (form) {
            const submitBtn = form.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${message}`;
                submitBtn.disabled = true;
            }
        }
    },
    
    hideLoading(formId) {
        const form = document.getElementById(formId);
        if (form) {
            const submitBtn = form.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.innerHTML = formId.includes('login') ? 
                    '<i class="fas fa-sign-in-alt"></i> Entrar' : 
                    '<i class="fas fa-user-plus"></i> Cadastrar';
                submitBtn.disabled = false;
            }
        }
    },
    
    // ==========================================================================
    // MÓDULO DE ANIMAÇÕES
    // ==========================================================================
    
    initAnimations() {
        console.log('🎬 Inicializando animações...');
        
        // Configurar elementos para animação
        const animatedElements = document.querySelectorAll('.fade-in');
        
        animatedElements.forEach(element => {
            element.style.opacity = '0';
            element.style.transform = 'translateY(20px)';
            element.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        });
        
        // Observador de interseção
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                    
                    // Adicionar classe para animações específicas
                    if (entry.target.classList.contains('feature-card')) {
                        entry.target.classList.add('animated');
                    }
                    
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });
        
        // Observar elementos
        animatedElements.forEach(element => observer.observe(element));
        
        // Animações na rolagem
        window.addEventListener('scroll', this.handleScrollAnimations.bind(this));
    },
    
    handleScrollAnimations() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const header = document.querySelector('header');
        
        // Header com blur ao rolar
        if (scrollTop > 100) {
            header.style.backdropFilter = 'blur(10px)';
            header.style.backgroundColor = 'rgba(0, 86, 179, 0.95)';
        } else {
            header.style.backdropFilter = 'blur(0px)';
            header.style.backgroundColor = '';
        }
        
        // Progresso da leitura
        this.updateReadingProgress();
    },
    
    updateReadingProgress() {
        const progressBar = document.getElementById('reading-progress');
        if (!progressBar) return;
        
        const windowHeight = window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight - windowHeight;
        const scrolled = window.pageYOffset;
        const progress = (scrolled / documentHeight) * 100;
        
        progressBar.style.width = `${progress}%`;
    },
    
    // ==========================================================================
    // MÓDULO DO BLOG
    // ==========================================================================
    
    initBlog() {
        console.log('📝 Inicializando blog...');
        
        // Dados do blog
        const blogPosts = [
            {
                id: 1,
                title: "Tecnologia Assistiva: O que há de novo?",
                date: "15 Jun, 2023",
                comments: 12,
                likes: 45,
                excerpt: "Descubra as últimas inovações em tecnologia para a comunidade surda e como elas estão transformando vidas.",
                category: "Tecnologia",
                icon: "microchip",
                color: "purple",
                readTime: "5 min"
            },
            {
                id: 2,
                title: "Direitos da Pessoa Surda: Lei Brasileira de Inclusão",
                date: "2 Jun, 2023",
                comments: 8,
                likes: 32,
                excerpt: "Conheça seus direitos garantidos por lei e como fazer valer a Lei Brasileira de Inclusão no dia a dia.",
                category: "Legislação",
                icon: "gavel",
                color: "blue",
                readTime: "7 min"
            },
            {
                id: 3,
                title: "Dicas para uma Comunicação Inclusiva",
                date: "28 Mai, 2023",
                comments: 15,
                likes: 56,
                excerpt: "Aprenda como se comunicar de forma mais acessível com pessoas surdas e com deficiência auditiva.",
                category: "Comunicação",
                icon: "comments",
                color: "orange",
                readTime: "4 min"
            },
            {
                id: 4,
                title: "História da Libras: Da Origem ao Reconhecimento",
                date: "10 Mai, 2023",
                comments: 22,
                likes: 78,
                excerpt: "Uma jornada pela história da Língua Brasileira de Sinais e sua luta por reconhecimento.",
                category: "História",
                icon: "history",
                color: "teal",
                readTime: "8 min"
            }
        ];
        
        // Renderizar posts
        const blogContainer = document.getElementById('blog-posts');
        if (blogContainer) {
            blogContainer.innerHTML = '';
            
            blogPosts.forEach(post => {
                const postElement = this.createBlogPost(post);
                blogContainer.appendChild(postElement);
            });
            
            // Adicionar eventos
            this.initBlogInteractions();
        }
    },
    
    createBlogPost(post) {
        const article = document.createElement('article');
        article.className = 'blog-card fade-in';
        article.dataset.id = post.id;
        
        article.innerHTML = `
            <div class="blog-image" style="background: linear-gradient(135deg, var(--primary-blue), var(--accent-purple))">
                <i class="fas fa-${post.icon}"></i>
            </div>
            <div class="blog-content">
                <div class="blog-meta">
                    <span class="category" style="background: var(--accent-${post.color}); color: white; padding: 0.25rem 0.75rem; border-radius: 15px; font-size: 0.8rem;">
                        ${post.category}
                    </span>
                    <span><i class="far fa-clock"></i> ${post.readTime}</span>
                </div>
                <h3>${post.title}</h3>
                <p>${post.excerpt}</p>
                <div class="blog-footer">
                    <div class="blog-stats">
                        <span><i class="far fa-calendar"></i> ${post.date}</span>
                        <span><i class="far fa-comment"></i> ${post.comments}</span>
                        <span><i class="far fa-heart"></i> ${post.likes}</span>
                    </div>
                    <button class="btn-small read-more" data-id="${post.id}">
                        <i class="fas fa-book-open"></i> Ler mais
                    </button>
                </div>
            </div>
        `;
        
        return article;
    },
    
    initBlogInteractions() {
        // Botões "Ler mais"
        document.querySelectorAll('.read-more').forEach(button => {
            button.addEventListener('click', (e) => {
                const postId = e.target.closest('.read-more').dataset.id;
                this.openBlogPost(postId);
            });
        });
        
        // Likes
        document.querySelectorAll('.fa-heart').forEach(icon => {
            icon.addEventListener('click', (e) => {
                e.stopPropagation();
                const heart = e.target;
                heart.classList.toggle('far');
                heart.classList.toggle('fas');
                heart.classList.toggle('liked');
                
                // Animação
                heart.style.transform = 'scale(1.2)';
                setTimeout(() => {
                    heart.style.transform = 'scale(1)';
                }, 200);
            });
        });
    },
    
    openBlogPost(postId) {
        // Em uma implementação real, carregaria o post completo
        this.showNotification(`Abrindo post #${postId}...`, 'info');
        
        // Simular carregamento
        setTimeout(() => {
            this.showNotification('Recurso de leitura completa em desenvolvimento!', 'warning');
        }, 1000);
    },
    
    // ==========================================================================
    // MÓDULO DE ALERTAS
    // ==========================================================================
    
    initAlertSystem() {
        console.log('🔔 Inicializando sistema de alertas...');
        
        // Elementos
        const enableAlertsBtn = document.getElementById('enable-alerts');
        const testAlertBtn = document.getElementById('test-alert');
        const alertVisual = document.getElementById('alert-visual');
        const soundItems = document.querySelectorAll('.sound-item');
        const sensitivityControl = document.getElementById('sensitivity');
        const sensitivityValue = document.getElementById('sensitivity-value');
        
        if (!enableAlertsBtn) return;
        
        // Estado
        let alertsActive = false;
        let alertInterval = null;
        let alertHistory = [];
        
        // Habilitar/desabilitar alertas
        enableAlertsBtn.addEventListener('click', () => {
            if (!alertsActive) {
                // Ativar sistema
                this.activateAlertSystem();
                alertsActive = true;
                enableAlertsBtn.innerHTML = '<i class="fas fa-bell-slash"></i> Desativar Alertas';
                enableAlertsBtn.classList.remove('btn-primary');
                enableAlertsBtn.classList.add('btn-secondary');
                
                // Feedback
                this.showNotification('Sistema de alertas ativado', 'success');
                this.announceToScreenReader('Sistema de alertas ativado');
                
            } else {
                // Desativar sistema
                this.deactivateAlertSystem();
                alertsActive = false;
                enableAlertsBtn.innerHTML = '<i class="fas fa-bell"></i> Ativar Monitoramento';
                enableAlertsBtn.classList.remove('btn-secondary');
                enableAlertsBtn.classList.add('btn-primary');
                
                // Feedback
                this.showNotification('Sistema de alertas desativado', 'info');
                this.announceToScreenReader('Sistema de alertas desativado');
            }
        });
        
        // Testar alerta
        if (testAlertBtn) {
            testAlertBtn.addEventListener('click', () => {
                this.triggerTestAlert();
            });
        }
        
        // Sons monitorados
        soundItems.forEach(item => {
            item.addEventListener('click', () => {
                item.classList.toggle('active');
                
                const sound = item.dataset.sound;
                const isActive = item.classList.contains('active');
                
                // Atualizar ícone
                const icon = item.querySelector('.sound-toggle i');
                icon.classList.toggle('fa-check');
                icon.classList.toggle('fa-times');
                
                // Feedback
                const soundName = item.querySelector('.sound-name').textContent;
                this.showNotification(
                    `${soundName} ${isActive ? 'ativado' : 'desativado'} para monitoramento`,
                    isActive ? 'success' : 'warning'
                );
            });
        });
        
        // Sensibilidade
        if (sensitivityControl && sensitivityValue) {
            sensitivityControl.addEventListener('input', (e) => {
                const value = e.target.value;
                sensitivityValue.textContent = value;
                
                // Salvar preferência
                this.user.preferences.alertSensitivity = value;
                localStorage.setItem('alertSensitivity', value);
            });
            
            // Carregar valor salvo
            const savedSensitivity = localStorage.getItem('alertSensitivity');
            if (savedSensitivity) {
                sensitivityControl.value = savedSensitivity;
                sensitivityValue.textContent = savedSensitivity;
            }
        }
        
        // Sistema de alertas
        this.alertSystem = {
            active: false,
            interval: null,
            history: [],
            triggerTestAlert: this.triggerTestAlert.bind(this),
            addToHistory: this.addAlertToHistory.bind(this)
        };
    },
    
    activateAlertSystem() {
        const alertVisual = document.getElementById('alert-visual');
        if (!alertVisual) return;
        
        // Atualizar visual
        alertVisual.classList.add('active');
        alertVisual.querySelector('.status-icon i').className = 'fas fa-bell';
        alertVisual.querySelector('.status-text').textContent = 'Monitorando Sons';
        
        // Simular detecção (em implementação real, usar Web Audio API)
        this.alertSystem.interval = setInterval(() => {
            // Simular detecção aleatória
            if (Math.random() > 0.8) {
                const sounds = Array.from(document.querySelectorAll('.sound-item.active'));
                if (sounds.length > 0) {
                    const randomSound = sounds[Math.floor(Math.random() * sounds.length)];
                    const soundName = randomSound.querySelector('.sound-name').textContent;
                    
                    this.triggerAlert(soundName);
                }
            }
        }, 5000);
        
        this.alertSystem.active = true;
    },
    
    deactivateAlertSystem() {
        const alertVisual = document.getElementById('alert-visual');
        if (!alertVisual) return;
        
        // Atualizar visual
        alertVisual.classList.remove('active');
        alertVisual.querySelector('.status-icon i').className = 'fas fa-bell-slash';
        alertVisual.querySelector('.status-text').textContent = 'Sistema Inativo';
        
        // Parar monitoramento
        if (this.alertSystem.interval) {
            clearInterval(this.alertSystem.interval);
            this.alertSystem.interval = null;
        }
        
        this.alertSystem.active = false;
    },
    
    triggerAlert(soundName) {
        // Atualizar visual do alerta
        const alertVisual = document.getElementById('alert-visual');
        if (alertVisual) {
            alertVisual.querySelector('.status-text').textContent = `ALERTA: ${soundName}`;
            
            // Piscar
            let flashCount = 0;
            const flashInterval = setInterval(() => {
                alertVisual.classList.toggle('flash');
                flashCount++;
                
                if (flashCount >= 6) {
                    clearInterval(flashInterval);
                    alertVisual.classList.remove('flash');
                    
                    if (this.alertSystem.active) {
                        alertVisual.querySelector('.status-text').textContent = 'Monitorando Sons';
                    }
                }
            }, 500);
        }
        
        // Adicionar ao histórico
        this.addAlertToHistory(soundName);
        
        // Notificação
        this.showNotification(`Alerta: ${soundName} detectado!`, 'warning');
        
        // Anunciar para leitor de tela
        this.announceToScreenReader(`Alerta: ${soundName} detectado`);
        
        // Vibração (se suportado)
        if (this.user.preferences.vibration && 'vibrate' in navigator) {
            navigator.vibrate([200, 100, 200]);
        }
    },
    
    triggerTestAlert() {
        const sounds = ['Alarme de Incêndio', 'Campainha', 'Telefone', 'Detector de Fumaça'];
        const randomSound = sounds[Math.floor(Math.random() * sounds.length)];
        
        this.triggerAlert(randomSound);
        
        // Feedback
        this.showNotification('Alerta de teste acionado', 'info');
    },
    
    addAlertToHistory(soundName) {
        const alertHistory = document.getElementById('alert-history');
        if (!alertHistory) return;
        
        const alert = {
            id: Date.now(),
            sound: soundName,
            time: new Date().toLocaleTimeString(),
            date: new Date().toLocaleDateString()
        };
        
        // Adicionar ao array
        this.alertSystem.history.unshift(alert);
        
        // Limitar histórico
        if (this.alertSystem.history.length > 10) {
            this.alertSystem.history.pop();
        }
        
        // Atualizar UI
        this.updateAlertHistory();
        
        // Salvar no localStorage
        localStorage.setItem('alertHistory', JSON.stringify(this.alertSystem.history));
    },
    
    updateAlertHistory() {
        const historyContainer = document.getElementById('alert-history');
        if (!historyContainer) return;
        
        if (this.alertSystem.history.length === 0) {
            historyContainer.innerHTML = `
                <div class="history-empty">
                    <i class="fas fa-history"></i>
                    <p>Nenhum alerta detectado ainda</p>
                </div>
            `;
            return;
        }
        
        historyContainer.innerHTML = this.alertSystem.history.map(alert => `
            <div class="history-item">
                <div class="history-icon">
                    <i class="fas fa-bell"></i>
                </div>
                <div class="history-details">
                    <div class="history-sound">${alert.sound}</div>
                    <div class="history-time">${alert.time} - ${alert.date}</div>
                </div>
            </div>
        `).join('');
    },
    
    // ==========================================================================
    // MÓDULO DO BANCO DE DADOS
    // ==========================================================================
    
    initDatabase() {
        console.log('💾 Inicializando banco de dados...');
        
        // Inicializar dados se não existirem
        this.initDefaultData();
        
        // Carregar dados do usuário
        this.loadUserData();
        
        // Carregar progresso da academia
        this.loadAcademyProgress();
    },
    
    initDefaultData() {
        // Dicionário de Libras padrão
        if (!localStorage.getItem('librasDictionary')) {
            const defaultDictionary = this.getDefaultDictionary();
            localStorage.setItem('librasDictionary', JSON.stringify(defaultDictionary));
        }
        
        // Configurações padrão
        const defaultSettings = {
            theme: 'light',
            fontSize: '16px',
            language: 'pt-BR',
            notifications: true,
            soundEffects: true,
            highContrast: false
        };
        
        if (!localStorage.getItem('appSettings')) {
            localStorage.setItem('appSettings', JSON.stringify(defaultSettings));
        }
    },
    
    getDefaultDictionary() {
        return [
            {
                id: 1,
                portugues: 'Olá',
                libras: 'Mão direita aberta, levantar até a altura da testa e balançar levemente',
                category: 'cumprimentos',
                icon: 'hand-wave',
                difficulty: 'fácil'
            },
            {
                id: 2,
                portugues: 'Obrigado',
                libras: 'Mão aberta no queixo, movendo para frente',
                category: 'cumprimentos',
                icon: 'hand-heart',
                difficulty: 'fácil'
            },
            {
                id: 3,
                portugues: 'Bom dia',
                libras: 'Mão plana no queixo (bom) + mão fazendo arco (dia)',
                category: 'cumprimentos',
                icon: 'sun',
                difficulty: 'fácil'
            },
            {
                id: 4,
                portugues: 'Mãe',
                libras: 'Polegar da mão aberta tocando o queixo',
                category: 'familia',
                icon: 'female',
                difficulty: 'fácil'
            },
            {
                id: 5,
                portugues: 'Pai',
                libras: 'Polegar da mão aberta tocando a testa',
                category: 'familia',
                icon: 'male',
                difficulty: 'fácil'
            },
            {
                id: 6,
                portugues: 'Água',
                libras: 'Letra W com três dedos no queixo',
                category: 'comida',
                icon: 'water',
                difficulty: 'médio'
            },
            {
                id: 7,
                portugues: 'Comer',
                libras: 'Mão fechada levando à boca várias vezes',
                category: 'verbos',
                icon: 'eat',
                difficulty: 'fácil'
            },
            {
                id: 8,
                portugues: 'Estudar',
                libras: 'Mãos abertas uma sobre a outra, afastando e aproximando',
                category: 'verbos',
                icon: 'study',
                difficulty: 'médio'
            }
        ];
    },
    
    loadUserData() {
        const userData = localStorage.getItem('userData');
        if (userData) {
            try {
                const data = JSON.parse(userData);
                this.user = { ...this.user, ...data, isLoggedIn: true };
                this.updateLoginUI(true);
            } catch (error) {
                console.error('Erro ao carregar dados do usuário:', error);
            }
        }
    },
    
    loadAcademyProgress() {
        const progress = localStorage.getItem('academyProgress');
        if (progress) {
            try {
                this.state.academyProgress = JSON.parse(progress);
            } catch (error) {
                console.error('Erro ao carregar progresso:', error);
            }
        }
    },
    
    saveAcademyProgress() {
        localStorage.setItem('academyProgress', JSON.stringify(this.state.academyProgress));
    },
    
    // ==========================================================================
    // MÓDULO DO ASSISTENTE DE VOZ
    // ==========================================================================
    
    initVoiceAssistant() {
        console.log('🎤 Inicializando assistente de voz...');
        
        // Verificar suporte
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            console.warn('Assistente de voz não suportado neste navegador');
            return;
        }
        
        // Configurar botão
        const voiceBtn = document.getElementById('voice-assistant');
        if (voiceBtn) {
            voiceBtn.addEventListener('click', () => this.toggleVoiceAssistant());
        }
    },
    
    toggleVoiceAssistant() {
        if (!this.voiceAssistant) {
            this.voiceAssistant = {
                active: false,
                recognition: null,
                start: () => this.startVoiceAssistant(),
                stop: () => this.stopVoiceAssistant()
            };
        }
        
        if (!this.voiceAssistant.active) {
            this.startVoiceAssistant();
        } else {
            this.stopVoiceAssistant();
        }
    },
    
    startVoiceAssistant() {
        if (!this.voiceAssistant) return;
        
        try {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.voiceAssistant.recognition = new SpeechRecognition();
            
            this.voiceAssistant.recognition.continuous = true;
            this.voiceAssistant.recognition.interimResults = true;
            this.voiceAssistant.recognition.lang = 'pt-BR';
            
            this.voiceAssistant.recognition.onstart = () => {
                this.voiceAssistant.active = true;
                this.showNotification('Assistente de voz ativado', 'success');
                this.announceToScreenReader('Assistente de voz ativado');
            };
            
            this.voiceAssistant.recognition.onresult = (event) => {
                let finalTranscript = '';
                let interimTranscript = '';
                
                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const transcript = event.results[i][0].transcript;
                    if (event.results[i].isFinal) {
                        finalTranscript += transcript;
                    } else {
                        interimTranscript += transcript;
                    }
                }
                
                // Processar comandos
                if (finalTranscript) {
                    this.processVoiceCommand(finalTranscript);
                }
            };
            
            this.voiceAssistant.recognition.onerror = (event) => {
                console.error('Erro no reconhecimento de voz:', event.error);
                this.showNotification('Erro no assistente de voz', 'error');
                this.stopVoiceAssistant();
            };
            
            this.voiceAssistant.recognition.onend = () => {
                if (this.voiceAssistant.active) {
                    // Reconectar
                    setTimeout(() => {
                        this.voiceAssistant.recognition.start();
                    }, 100);
                }
            };
            
            this.voiceAssistant.recognition.start();
            
        } catch (error) {
            console.error('Erro ao iniciar assistente de voz:', error);
            this.showNotification('Não foi possível ativar o assistente de voz', 'error');
        }
    },
    
    stopVoiceAssistant() {
        if (this.voiceAssistant && this.voiceAssistant.recognition) {
            this.voiceAssistant.recognition.stop();
            this.voiceAssistant.active = false;
            
            this.showNotification('Assistente de voz desativado', 'info');
            this.announceToScreenReader('Assistente de voz desativado');
        }
    },
    
    processVoiceCommand(command) {
        console.log('Comando de voz:', command);
        
        const lowerCommand = command.toLowerCase().trim();
        
        // Navegação
        if (lowerCommand.includes('ir para') || lowerCommand.includes('abrir')) {
            if (lowerCommand.includes('início') || lowerCommand.includes('home')) {
                this.navigateToSection('home');
            } else if (lowerCommand.includes('tradutor')) {
                this.navigateToSection('translator');
            } else if (lowerCommand.includes('academia')) {
                this.navigateToSection('academy');
            } else if (lowerCommand.includes('alertas')) {
                this.navigateToSection('alerts');
            } else if (lowerCommand.includes('blog')) {
                this.navigateToSection('blog');
            }
        }
        
        // Ações
        else if (lowerCommand.includes('ativar alertas')) {
            document.getElementById('enable-alerts')?.click();
        } else if (lowerCommand.includes('testar alerta')) {
            document.getElementById('test-alert')?.click();
        } else if (lowerCommand.includes('aumentar fonte')) {
            document.getElementById('font-increase')?.click();
        } else if (lowerCommand.includes('diminuir fonte')) {
            document.getElementById('font-decrease')?.click();
        } else if (lowerCommand.includes('alternar contraste')) {
            document.getElementById('contrast-toggle')?.click();
        }
        
        // Busca
        else if (lowerCommand.includes('buscar')) {
            const searchTerm = lowerCommand.replace('buscar', '').trim();
            if (searchTerm && document.getElementById('dictionary-search')) {
                document.getElementById('dictionary-search').value = searchTerm;
                document.getElementById('search-btn')?.click();
            }
        }
        
        // Ajuda
        else if (lowerCommand.includes('ajuda') || lowerCommand.includes('comandos')) {
            this.showVoiceCommandsHelp();
        }
    },
    
    navigateToSection(sectionId) {
        const section = document.getElementById(sectionId);
        if (section) {
            section.scrollIntoView({ behavior: 'smooth' });
            this.showNotification(`Navegando para ${sectionId}`, 'info');
        }
    },
    
    showVoiceCommandsHelp() {
        const commands = [
            'Comandos de voz disponíveis:',
            '- "Ir para [página]" para navegar',
            '- "Ativar alertas" para ligar o sistema',
            '- "Testar alerta" para simular um alerta',
            '- "Aumentar fonte" para aumentar o texto',
            '- "Buscar [palavra]" para pesquisar no dicionário',
            '- "Ajuda" para mostrar esta lista'
        ].join('\n');
        
        this.showNotification(commands, 'info', 5000);
    },
    
    // ==========================================================================
    // MÓDULO DE NOTIFICAÇÕES
    // ==========================================================================
    
    initNotifications() {
        console.log('📢 Inicializando sistema de notificações...');
        
        // Criar container de notificações
        if (!document.getElementById('notifications-container')) {
            const container = document.createElement('div');
            container.id = 'notifications-container';
            container.setAttribute('aria-live', 'polite');
            container.setAttribute('aria-atomic', 'true');
            document.body.appendChild(container);
        }
    },
    
    showNotification(message, type = 'info', duration = 3000) {
        const container = document.getElementById('notifications-container');
        if (!container) return;
        
        // Criar notificação
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.setAttribute('role', 'alert');
        
        // Ícone baseado no tipo
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${icons[type] || 'info-circle'}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close" aria-label="Fechar notificação">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        // Adicionar ao container
        container.appendChild(notification);
        
        // Animação de entrada
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        // Botão de fechar
        const closeBtn = notification.querySelector('.notification-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.removeNotification(notification);
            });
        }
        
        // Remover automaticamente
        if (duration > 0) {
            setTimeout(() => {
                this.removeNotification(notification);
            }, duration);
        }
        
        return notification;
    },
    
    removeNotification(notification) {
        notification.classList.remove('show');
        notification.classList.add('hide');
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    },
    
    // ==========================================================================
    // FUNÇÕES AUXILIARES
    // ==========================================================================
    
    checkBrowserSupport() {
        const supports = {
            speechRecognition: 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window,
            speechSynthesis: 'speechSynthesis' in window,
            webAudio: 'AudioContext' in window || 'webkitAudioContext' in window,
            vibration: 'vibrate' in navigator,
            localStorage: 'localStorage' in window
        };
        
        // Verificar se está offline
        if (!navigator.onLine) {
            this.showNotification('Você está offline. Algumas funcionalidades podem não estar disponíveis.', 'warning', 5000);
        }
        
        return supports;
    },
    
    loadUserPreferences() {
        // Carregar do localStorage
        const savedPreferences = localStorage.getItem('userPreferences');
        if (savedPreferences) {
            try {
                this.user.preferences = { ...this.user.preferences, ...JSON.parse(savedPreferences) };
            } catch (error) {
                console.error('Erro ao carregar preferências:', error);
            }
        }
    },
    
    saveUserPreferences() {
        localStorage.setItem('userPreferences', JSON.stringify(this.user.preferences));
    },
    
    updateUI() {
        // Atualizar estado de login
        this.updateLoginUI(this.user.isLoggedIn);
        
        // Atualizar tema
        this.updateTheme();
        
        // Atualizar progresso
        this.updateProgressUI();
    },
    
    updateLoginUI(isLoggedIn) {
        const loginButtons = document.querySelectorAll('#login-btn, #mobile-login-btn');
        
        if (isLoggedIn) {
            // Usuário logado
            loginButtons.forEach(btn => {
                const userData = JSON.parse(localStorage.getItem('userData') || '{}');
                const userName = userData.name || 'Usuário';
                btn.innerHTML = `<i class="fas fa-user-circle"></i> ${userName}`;
                btn.href = '#';
                btn.onclick = (e) => {
                    e.preventDefault();
                    this.showUserMenu();
                };
            });
        } else {
            // Usuário não logado
            loginButtons.forEach(btn => {
                btn.innerHTML = '<i class="fas fa-user"></i> Entrar';
                btn.href = '#';
                btn.onclick = (e) => {
                    e.preventDefault();
                    this.openModal('login');
                };
            });
        }
    },
    
    showUserMenu() {
        const userData = JSON.parse(localStorage.getItem('userData') || '{}');
        
        // Criar menu de usuário
        const menuHtml = `
            <div class="user-menu">
                <div class="user-info">
                    <div class="user-avatar">
                        <i class="fas fa-user-circle"></i>
                    </div>
                    <div class="user-details">
                        <h4>${userData.name || 'Usuário'}</h4>
                        <p>${userData.email || ''}</p>
                        <p class="user-type">${this.getUserTypeLabel(userData.userType)}</p>
                    </div>
                </div>
                <div class="user-menu-items">
                    <button class="menu-item" onclick="SoundBridge.openProfile()">
                        <i class="fas fa-user"></i> Meu Perfil
                    </button>
                    <button class="menu-item" onclick="SoundBridge.openSettings()">
                        <i class="fas fa-cog"></i> Configurações
                    </button>
                    <button class="menu-item" onclick="SoundBridge.showProgress()">
                        <i class="fas fa-chart-line"></i> Meu Progresso
                    </button>
                    <button class="menu-item" onclick="SoundBridge.logout()">
                        <i class="fas fa-sign-out-alt"></i> Sair
                    </button>
                </div>
            </div>
        `;
        
        // Mostrar como modal ou dropdown
        this.showNotification('Menu do usuário', 'info', 2000);
        
        // Por enquanto, apenas mostrar notificação
        setTimeout(() => {
            this.showNotification('Recurso em desenvolvimento!', 'warning');
        }, 1000);
    },
    
    getUserTypeLabel(type) {
        const labels = {
            'surdo': 'Pessoa Surda',
            'familia': 'Familiar',
            'educador': 'Educador',
            'empregador': 'Empregador',
            'interprete': 'Intérprete',
            'outro': 'Outro'
        };
        return labels[type] || 'Usuário';
    },
    
    openProfile() {
        this.showNotification('Perfil do usuário em desenvolvimento!', 'warning');
    },
    
    openSettings() {
        this.showNotification('Configurações em desenvolvimento!', 'warning');
    },
    
    showProgress() {
        this.showNotification('Progresso em desenvolvimento!', 'warning');
    },
    
    logout() {
        this.user.isLoggedIn = false;
        localStorage.removeItem('userData');
        this.updateLoginUI(false);
        
        this.showNotification('Logout realizado com sucesso!', 'success');
        this.announceToScreenReader('Logout realizado');
    },
    
    updateTheme() {
        // Implementar troca de tema claro/escuro
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const savedTheme = localStorage.getItem('theme');
        
        if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
            document.documentElement.setAttribute('data-theme', 'dark');
        } else {
            document.documentElement.setAttribute('data-theme', 'light');
        }
    },
    
    updateProgressUI() {
        // Atualizar progresso na academia
        const progress = this.state.academyProgress;
        
        // Elementos de progresso
        const levelElement = document.getElementById('user-level');
        const xpElement = document.getElementById('user-xp');
        const progressElement = document.getElementById('progress-text');
        
        if (levelElement) levelElement.textContent = `Nível ${progress.level}`;
        if (xpElement) xpElement.textContent = progress.xp;
        
        // Calcular porcentagem
        const xpForNextLevel = progress.level * 1000;
        const progressPercent = Math.min(100, (progress.xp / xpForNextLevel) * 100);
        
        if (progressElement) progressElement.textContent = `${Math.round(progressPercent)}%`;
        
        // Atualizar círculo de progresso
        const progressCircle = document.querySelector('.progress-bar');
        if (progressCircle) {
            progressCircle.style.strokeDashoffset = 175.93 - (175.93 * progressPercent) / 100;
        }
    },
    
    // ==========================================================================
    // EXPORTAÇÃO E INICIALIZAÇÃO
    // ==========================================================================
    
    // Exportar métodos públicos
    publicMethods: {
        showNotification: (message, type, duration) => SoundBridge.showNotification(message, type, duration),
        announceToScreenReader: (message) => SoundBridge.announceToScreenReader(message),
        navigateToSection: (sectionId) => SoundBridge.navigateToSection(sectionId),
        openModal: (modalName) => SoundBridge.openModal(modalName),
        closeModal: (modalName) => SoundBridge.closeModal(modalName),
        toggleVoiceAssistant: () => SoundBridge.toggleVoiceAssistant(),
        triggerTestAlert: () => SoundBridge.triggerTestAlert()
    }
};

// Inicializar quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    // Adicionar CSS para notificações
    const notificationStyles = `
        #notifications-container {
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 9999;
            display: flex;
            flex-direction: column;
            gap: 10px;
            max-width: 400px;
        }
        
        .notification {
            background: white;
            border-radius: 8px;
            padding: 16px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            display: flex;
            justify-content: space-between;
            align-items: center;
            transform: translateX(100%);
            opacity: 0;
            transition: transform 0.3s ease, opacity 0.3s ease;
            border-left: 4px solid #007bff;
        }
        
        .notification.show {
            transform: translateX(0);
            opacity: 1;
        }
        
        .notification.hide {
            transform: translateX(100%);
            opacity: 0;
        }
        
        .notification-success {
            border-left-color: #28a745;
        }
        
        .notification-error {
            border-left-color: #dc3545;
        }
        
        .notification-warning {
            border-left-color: #ffc107;
        }
        
        .notification-info {
            border-left-color: #17a2b8;
        }
        
        .notification-content {
            display: flex;
            align-items: center;
            gap: 12px;
            flex: 1;
        }
        
        .notification-content i {
            font-size: 1.2rem;
        }
        
        .notification-success .notification-content i {
            color: #28a745;
        }
        
        .notification-error .notification-content i {
            color: #dc3545;
        }
        
        .notification-warning .notification-content i {
            color: #ffc107;
        }
        
        .notification-info .notification-content i {
            color: #17a2b8;
        }
        
        .notification-close {
            background: none;
            border: none;
            color: #6c757d;
            cursor: pointer;
            font-size: 1rem;
            padding: 4px;
            border-radius: 4px;
            transition: background-color 0.2s;
        }
        
        .notification-close:hover {
            background-color: #f8f9fa;
            color: #dc3545;
        }
        
        .sr-only {
            position: absolute;
            width: 1px;
            height: 1px;
            padding: 0;
            margin: -1px;
            overflow: hidden;
            clip: rect(0, 0, 0, 0);
            white-space: nowrap;
            border: 0;
        }
        
        .user-menu {
            position: fixed;
            top: 80px;
            right: 20px;
            background: white;
            border-radius: 12px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.15);
            width: 300px;
            z-index: 1000;
            overflow: hidden;
        }
        
        .user-info {
            padding: 20px;
            background: linear-gradient(135deg, #0056b3, #0066cc);
            color: white;
        }
        
        .user-avatar {
            width: 60px;
            height: 60px;
            background: rgba(255,255,255,0.2);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 2rem;
            margin-bottom: 15px;
        }
        
        .user-details h4 {
            margin: 0 0 5px 0;
            color: white;
        }
        
        .user-details p {
            margin: 0;
            opacity: 0.9;
            font-size: 0.9rem;
        }
        
        .user-type {
            margin-top: 5px;
            padding: 3px 10px;
            background: rgba(255,255,255,0.2);
            border-radius: 15px;
            display: inline-block;
            font-size: 0.8rem;
        }
        
        .user-menu-items {
            padding: 10px 0;
        }
        
        .menu-item {
            width: 100%;
            padding: 12px 20px;
            background: none;
            border: none;
            text-align: left;
            display: flex;
            align-items: center;
            gap: 12px;
            cursor: pointer;
            transition: background-color 0.2s;
            color: #333;
            font-size: 0.95rem;
        }
        
        .menu-item:hover {
            background-color: #f8f9fa;
        }
        
        .menu-item i {
            width: 20px;
            color: #6c757d;
        }
        
        /* Animações do alerta */
        .flash {
            animation: flashAnimation 0.5s;
        }
        
        @keyframes flashAnimation {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
        }
        
        /* Estilos para erros de formulário */
        .form-error {
            background: #f8d7da;
            color: #721c24;
            padding: 12px;
            border-radius: 8px;
            margin-bottom: 15px;
            border-left: 4px solid #dc3545;
        }
        
        .field-error {
            color: #dc3545;
            font-size: 0.85rem;
            margin-top: 5px;
            display: block;
        }
        
        input.error,
        select.error,
        textarea.error {
            border-color: #dc3545 !important;
        }
        
        /* Histórico de alertas */
        .history-item {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 12px;
            background: rgba(255,255,255,0.05);
            border-radius: 8px;
            margin-bottom: 8px;
        }
        
        .history-icon {
            width: 40px;
            height: 40px;
            background: rgba(220, 53, 69, 0.2);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #dc3545;
        }
        
        .history-details {
            flex: 1;
        }
        
        .history-sound {
            font-weight: 600;
            color: white;
        }
        
        .history-time {
            font-size: 0.85rem;
            color: #adb5bd;
        }
    `;
    
    const styleSheet = document.createElement('style');
    styleSheet.textContent = notificationStyles;
    document.head.appendChild(styleSheet);
    
    // Inicializar a aplicação
    setTimeout(() => {
        SoundBridge.init();
    }, 100);
});

// Expor métodos públicos globalmente
window.SoundBridge = SoundBridge.publicMethods;