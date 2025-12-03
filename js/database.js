// ==========================================================================
// SOUNDBRIDGE - BANCO DE DADOS LOCAL
// ==========================================================================

class LocalDatabase {
    constructor() {
        this.name = 'SoundBridgeDB';
        this.version = 1;
        this.db = null;
        
        // Inicializar
        this.init();
    }
    
    async init() {
        console.log('💾 Inicializando banco de dados local...');
        
        try {
            // Verificar suporte do navegador
            if (!this.checkIndexedDBSupport()) {
                console.warn('IndexedDB não suportado, usando localStorage como fallback');
                this.useLocalStorageFallback = true;
                this.initLocalStorage();
                return;
            }
            
            // Abrir/criar banco de dados
            await this.openDatabase();
            
            // Criar stores se necessário
            await this.createStores();
            
            console.log('✅ Banco de dados inicializado com sucesso');
            
        } catch (error) {
            console.error('❌ Erro ao inicializar banco de dados:', error);
            this.useLocalStorageFallback = true;
            this.initLocalStorage();
        }
    }
    
    checkIndexedDBSupport() {
        return 'indexedDB' in window;
    }
    
    openDatabase() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.name, this.version);
            
            request.onerror = (event) => {
                console.error('Erro ao abrir banco de dados:', event.target.error);
                reject(event.target.error);
            };
            
            request.onsuccess = (event) => {
                this.db = event.target.result;
                resolve(this.db);
            };
            
            request.onupgradeneeded = (event) => {
                this.db = event.target.result;
                this.handleUpgrade(event);
            };
        });
    }
    
    handleUpgrade(event) {
        const db = event.target.result;
        const oldVersion = event.oldVersion || 0;
        
        console.log(`🔄 Atualizando banco de dados da versão ${oldVersion} para ${this.version}`);
        
        // Criar stores na primeira instalação
        if (oldVersion < 1) {
            // Store de usuários
            const userStore = db.createObjectStore('users', { keyPath: 'id', autoIncrement: true });
            userStore.createIndex('email', 'email', { unique: true });
            userStore.createIndex('createdAt', 'createdAt');
            
            // Store de progresso na academia
            const progressStore = db.createObjectStore('progress', { keyPath: 'userId' });
            progressStore.createIndex('level', 'level');
            progressStore.createIndex('lastPractice', 'lastPractice');
            
            // Store de sinais aprendidos
            const learnedSignsStore = db.createObjectStore('learnedSigns', { keyPath: ['userId', 'signId'] });
            learnedSignsStore.createIndex('userId', 'userId');
            learnedSignsStore.createIndex('signId', 'signId');
            learnedSignsStore.createIndex('learnedAt', 'learnedAt');
            
            // Store de histórico de alertas
            const alertsStore = db.createObjectStore('alerts', { keyPath: 'id', autoIncrement: true });
            alertsStore.createIndex('userId', 'userId');
            alertsStore.createIndex('timestamp', 'timestamp');
            alertsStore.createIndex('soundType', 'soundType');
            
            // Store de configurações
            const settingsStore = db.createObjectStore('settings', { keyPath: 'userId' });
            
            // Store de transcrições
            const transcriptsStore = db.createObjectStore('transcripts', { keyPath: 'id', autoIncrement: true });
            transcriptsStore.createIndex('userId', 'userId');
            transcriptsStore.createIndex('createdAt', 'createdAt');
            
            console.log('📦 Stores criadas com sucesso');
        }
    }
    
    createStores() {
        // Store já criada no onupgradeneeded
        return Promise.resolve();
    }
    
    // ==========================================================================
    // OPERAÇÕES CRUD
    // ==========================================================================
    
    // USUÁRIOS
    async saveUser(userData) {
        if (this.useLocalStorageFallback) {
            return this.saveToLocalStorage('user', userData);
        }
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['users'], 'readwrite');
            const store = transaction.objectStore('users');
            const request = store.put(userData);
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
    
    async getUser(userId) {
        if (this.useLocalStorageFallback) {
            return this.getFromLocalStorage('user');
        }
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['users'], 'readonly');
            const store = transaction.objectStore('users');
            const request = store.get(userId);
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
    
    async getUserByEmail(email) {
        if (this.useLocalStorageFallback) {
            const user = this.getFromLocalStorage('user');
            return user && user.email === email ? user : null;
        }
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['users'], 'readonly');
            const store = transaction.objectStore('users');
            const index = store.index('email');
            const request = index.get(email);
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
    
    // PROGRESSO
    async saveProgress(userId, progressData) {
        if (this.useLocalStorageFallback) {
            return this.saveToLocalStorage(`progress_${userId}`, progressData);
        }
        
        const data = { userId, ...progressData };
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['progress'], 'readwrite');
            const store = transaction.objectStore('progress');
            const request = store.put(data);
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
    
    async getProgress(userId) {
        if (this.useLocalStorageFallback) {
            return this.getFromLocalStorage(`progress_${userId}`);
        }
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['progress'], 'readonly');
            const store = transaction.objectStore('progress');
            const request = store.get(userId);
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
    
    // SINAIS APRENDIDOS
    async saveLearnedSign(userId, signId) {
        if (this.useLocalStorageFallback) {
            const key = `learnedSigns_${userId}`;
            const learnedSigns = this.getFromLocalStorage(key) || [];
            
            if (!learnedSigns.includes(signId)) {
                learnedSigns.push(signId);
                this.saveToLocalStorage(key, learnedSigns);
            }
            return signId;
        }
        
        const data = {
            userId,
            signId,
            learnedAt: new Date().toISOString()
        };
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['learnedSigns'], 'readwrite');
            const store = transaction.objectStore('learnedSigns');
            const request = store.put(data);
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
    
    async getLearnedSigns(userId) {
        if (this.useLocalStorageFallback) {
            return this.getFromLocalStorage(`learnedSigns_${userId}`) || [];
        }
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['learnedSigns'], 'readonly');
            const store = transaction.objectStore('learnedSigns');
            const index = store.index('userId');
            const request = index.getAll(userId);
            
            request.onsuccess = () => {
                const signs = request.result.map(item => item.signId);
                resolve(signs);
            };
            request.onerror = () => reject(request.error);
        });
    }
    
    // ALERTAS
    async saveAlert(userId, alertData) {
        if (this.useLocalStorageFallback) {
            const key = `alerts_${userId}`;
            const alerts = this.getFromLocalStorage(key) || [];
            alerts.push({
                ...alertData,
                id: Date.now(),
                timestamp: new Date().toISOString()
            });
            
            // Manter apenas os últimos 100 alertas
            if (alerts.length > 100) {
                alerts.splice(0, alerts.length - 100);
            }
            
            this.saveToLocalStorage(key, alerts);
            return alertData;
        }
        
        const data = {
            userId,
            ...alertData,
            timestamp: new Date().toISOString()
        };
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['alerts'], 'readwrite');
            const store = transaction.objectStore('alerts');
            const request = store.add(data);
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
    
    async getAlerts(userId, limit = 50) {
        if (this.useLocalStorageFallback) {
            const alerts = this.getFromLocalStorage(`alerts_${userId}`) || [];
            return alerts.slice(-limit).reverse();
        }
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['alerts'], 'readonly');
            const store = transaction.objectStore('alerts');
            const index = store.index('userId');
            const request = index.getAll(userId);
            
            request.onsuccess = () => {
                const alerts = request.result
                    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                    .slice(0, limit);
                resolve(alerts);
            };
            request.onerror = () => reject(request.error);
        });
    }
    
    // TRANSCRIÇÕES
    async saveTranscript(userId, transcriptData) {
        if (this.useLocalStorageFallback) {
            const key = `transcripts_${userId}`;
            const transcripts = this.getFromLocalStorage(key) || [];
            transcripts.push({
                ...transcriptData,
                id: Date.now(),
                createdAt: new Date().toISOString()
            });
            
            // Manter apenas os últimos 50
            if (transcripts.length > 50) {
                transcripts.splice(0, transcripts.length - 50);
            }
            
            this.saveToLocalStorage(key, transcripts);
            return transcriptData;
        }
        
        const data = {
            userId,
            ...transcriptData,
            createdAt: new Date().toISOString()
        };
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['transcripts'], 'readwrite');
            const store = transaction.objectStore('transcripts');
            const request = store.add(data);
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
    
    async getTranscripts(userId, limit = 20) {
        if (this.useLocalStorageFallback) {
            const transcripts = this.getFromLocalStorage(`transcripts_${userId}`) || [];
            return transcripts.slice(-limit).reverse();
        }
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['transcripts'], 'readonly');
            const store = transaction.objectStore('transcripts');
            const index = store.index('userId');
            const request = index.getAll(userId);
            
            request.onsuccess = () => {
                const transcripts = request.result
                    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                    .slice(0, limit);
                resolve(transcripts);
            };
            request.onerror = () => reject(request.error);
        });
    }
    
    // CONFIGURAÇÕES
    async saveSettings(userId, settings) {
        if (this.useLocalStorageFallback) {
            return this.saveToLocalStorage(`settings_${userId}`, settings);
        }
        
        const data = { userId, ...settings };
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['settings'], 'readwrite');
            const store = transaction.objectStore('settings');
            const request = store.put(data);
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
    
    async getSettings(userId) {
        if (this.useLocalStorageFallback) {
            return this.getFromLocalStorage(`settings_${userId}`) || {};
        }
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['settings'], 'readonly');
            const store = transaction.objectStore('settings');
            const request = store.get(userId);
            
            request.onsuccess = () => resolve(request.result || {});
            request.onerror = () => reject(request.error);
        });
    }
    
    // ==========================================================================
    // OPERAÇÕES DE LIMPEZA
    // ==========================================================================
    
    async clearUserData(userId) {
        if (this.useLocalStorageFallback) {
            this.clearLocalStorageUserData(userId);
            return;
        }
        
        const stores = ['progress', 'learnedSigns', 'alerts', 'settings', 'transcripts'];
        const promises = stores.map(storeName => this.clearStoreByUserId(storeName, userId));
        
        await Promise.all(promises);
    }
    
    async clearStoreByUserId(storeName, userId) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            
            let request;
            if (storeName === 'progress' || storeName === 'settings') {
                request = store.delete(userId);
            } else {
                const index = store.index('userId');
                const range = IDBKeyRange.only(userId);
                request = index.openCursor(range);
                
                request.onsuccess = (event) => {
                    const cursor = event.target.result;
                    if (cursor) {
                        cursor.delete();
                        cursor.continue();
                    } else {
                        resolve();
                    }
                };
                
                request.onerror = () => reject(request.error);
                return;
            }
            
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }
    
    // ==========================================================================
    // BACKUP E RESTAURAÇÃO
    // ==========================================================================
    
    async exportUserData(userId) {
        const data = {
            version: this.version,
            exportedAt: new Date().toISOString(),
            user: await this.getUser(userId),
            progress: await this.getProgress(userId),
            learnedSigns: await this.getLearnedSigns(userId),
            alerts: await this.getAlerts(userId, 1000),
            transcripts: await this.getTranscripts(userId, 1000),
            settings: await this.getSettings(userId)
        };
        
        return data;
    }
    
    async importUserData(userId, data) {
        if (data.user) {
            await this.saveUser(data.user);
        }
        
        if (data.progress) {
            await this.saveProgress(userId, data.progress);
        }
        
        if (data.learnedSigns && Array.isArray(data.learnedSigns)) {
            for (const signId of data.learnedSigns) {
                await this.saveLearnedSign(userId, signId);
            }
        }
        
        if (data.settings) {
            await this.saveSettings(userId, data.settings);
        }
        
        // Nota: alertas e transcrições geralmente não são importados
        // para evitar duplicação de dados temporários
    }
    
    // ==========================================================================
    // FALLBACK PARA LOCALSTORAGE
    // ==========================================================================
    
    initLocalStorage() {
        console.log('📦 Usando localStorage como fallback');
        
        // Inicializar dados padrão se não existirem
        this.initLocalStorageDefaults();
    }
    
    initLocalStorageDefaults() {
        const defaults = {
            'app_settings': {
                theme: 'light',
                fontSize: '16px',
                highContrast: false,
                language: 'pt-BR'
            },
            'academy_progress': {
                level: 1,
                xp: 0,
                dailyStreak: 0,
                lastPractice: null
            }
        };
        
        Object.entries(defaults).forEach(([key, value]) => {
            if (!localStorage.getItem(key)) {
                localStorage.setItem(key, JSON.stringify(value));
            }
        });
    }
    
    saveToLocalStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return data;
        } catch (error) {
            console.error('Erro ao salvar no localStorage:', error);
            throw error;
        }
    }
    
    getFromLocalStorage(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Erro ao ler do localStorage:', error);
            return null;
        }
    }
    
    clearLocalStorageUserData(userId) {
        const keys = [
            `progress_${userId}`,
            `learnedSigns_${userId}`,
            `alerts_${userId}`,
            `transcripts_${userId}`,
            `settings_${userId}`
        ];
        
        keys.forEach(key => localStorage.removeItem(key));
    }
    
    // ==========================================================================
    // UTILITÁRIOS
    // ==========================================================================
    
    async getStatistics(userId) {
        const [progress, learnedSigns, alerts, transcripts] = await Promise.all([
            this.getProgress(userId),
            this.getLearnedSigns(userId),
            this.getAlerts(userId),
            this.getTranscripts(userId)
        ]);
        
        return {
            user: {
                level: progress?.level || 1,
                xp: progress?.xp || 0,
                dailyStreak: progress?.dailyStreak || 0
            },
            academy: {
                learnedSigns: learnedSigns?.length || 0,
                totalSigns: 44, // Total de sinais no dicionário
                completionRate: Math.round((learnedSigns?.length || 0) / 44 * 100)
            },
            alerts: {
                total: alerts?.length || 0,
                last7Days: this.filterLast7Days(alerts).length
            },
            transcripts: {
                total: transcripts?.length || 0,
                totalWords: this.calculateTotalWords(transcripts),
                lastMonth: this.filterLast30Days(transcripts).length
            }
        };
    }
    
    filterLast7Days(items) {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        
        return items.filter(item => {
            const date = new Date(item.timestamp || item.createdAt);
            return date >= sevenDaysAgo;
        });
    }
    
    filterLast30Days(items) {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        return items.filter(item => {
            const date = new Date(item.timestamp || item.createdAt);
            return date >= thirtyDaysAgo;
        });
    }
    
    calculateTotalWords(transcripts) {
        if (!transcripts) return 0;
        
        return transcripts.reduce((total, transcript) => {
            const text = transcript.text || '';
            return total + text.split(/\s+/).filter(word => word.length > 0).length;
        }, 0);
    }
    
    // ==========================================================================
    // MANUTENÇÃO DO BANCO DE DADOS
    // ==========================================================================
    
    async cleanupOldData(daysToKeep = 30) {
        if (this.useLocalStorageFallback) {
            this.cleanupLocalStorageOldData(daysToKeep);
            return;
        }
        
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
        
        await Promise.all([
            this.cleanupStoreByDate('alerts', 'timestamp', cutoffDate),
            this.cleanupStoreByDate('transcripts', 'createdAt', cutoffDate)
        ]);
        
        console.log(`🧹 Limpeza concluída: dados antigos removidos (mais de ${daysToKeep} dias)`);
    }
    
    async cleanupStoreByDate(storeName, dateField, cutoffDate) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const index = store.index(dateField);
            const range = IDBKeyRange.upperBound(cutoffDate.toISOString());
            const request = index.openCursor(range);
            
            request.onsuccess = (event) => {
                const cursor = event.target.result;
                if (cursor) {
                    cursor.delete();
                    cursor.continue();
                } else {
                    resolve();
                }
            };
            
            request.onerror = () => reject(request.error);
        });
    }
    
    cleanupLocalStorageOldData(daysToKeep) {
        const cutoffTime = Date.now() - (daysToKeep * 24 * 60 * 60 * 1000);
        
        // Processar alertas
        Object.keys(localStorage).forEach(key => {
            if (key.startsWith('alerts_')) {
                try {
                    const alerts = JSON.parse(localStorage.getItem(key)) || [];
                    const filteredAlerts = alerts.filter(alert => {
                        const alertTime = new Date(alert.timestamp).getTime();
                        return alertTime > cutoffTime;
                    });
                    
                    if (filteredAlerts.length !== alerts.length) {
                        localStorage.setItem(key, JSON.stringify(filteredAlerts));
                    }
                } catch (error) {
                    console.error(`Erro ao processar ${key}:`, error);
                }
            }
            
            if (key.startsWith('transcripts_')) {
                try {
                    const transcripts = JSON.parse(localStorage.getItem(key)) || [];
                    const filteredTranscripts = transcripts.filter(transcript => {
                        const transcriptTime = new Date(transcript.createdAt).getTime();
                        return transcriptTime > cutoffTime;
                    });
                    
                    if (filteredTranscripts.length !== transcripts.length) {
                        localStorage.setItem(key, JSON.stringify(filteredTranscripts));
                    }
                } catch (error) {
                    console.error(`Erro ao processar ${key}:`, error);
                }
            }
        });
    }
    
    // ==========================================================================
    // DIAGNÓSTICO
    // ==========================================================================
    
    async getDatabaseInfo() {
        if (this.useLocalStorageFallback) {
            return this.getLocalStorageInfo();
        }
        
        const stores = ['users', 'progress', 'learnedSigns', 'alerts', 'settings', 'transcripts'];
        const counts = {};
        
        for (const storeName of stores) {
            counts[storeName] = await this.getStoreCount(storeName);
        }
        
        return {
            name: this.name,
            version: this.version,
            type: 'IndexedDB',
            storageEstimate: await this.getStorageEstimate(),
            counts,
            totalRecords: Object.values(counts).reduce((a, b) => a + b, 0)
        };
    }
    
    async getStoreCount(storeName) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.count();
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
    
    async getStorageEstimate() {
        if ('storage' in navigator && 'estimate' in navigator.storage) {
            try {
                const estimate = await navigator.storage.estimate();
                return {
                  usage: estimate.usage,
                  quota: estimate.quota,
                  percentage: estimate.usage && estimate.quota ? 
                    Math.round((estimate.usage / estimate.quota) * 100) : 0
                };
            } catch (error) {
                console.error('Erro ao estimar armazenamento:', error);
            }
        }
        return null;
    }
    
    getLocalStorageInfo() {
        let totalSize = 0;
        const items = {};
        
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            const value = localStorage.getItem(key);
            const size = new Blob([value]).size;
            
            items[key] = {
                size,
                type: typeof value
            };
            
            totalSize += size;
        }
        
        return {
            name: 'localStorage',
            version: '1.0',
            type: 'LocalStorage',
            totalSize,
            itemCount: localStorage.length,
            items
        };
    }
}

// Inicializar quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    window.localDatabase = new LocalDatabase();
});

// Exportar para uso global
window.LocalDatabase = LocalDatabase;