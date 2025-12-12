
import { FinancialProfile, Goal, Transaction } from '../types';

// Points to the Express Server
const API_URL = 'http://localhost:3001/api';

// 🛡️ MOCK BACKEND ENGINE
// This ensures the app works immediately even if the Node.js server isn't running.
const STORAGE_KEY = 'realizo_cloud_db_v1';

class MockBackend {
    private getDB() {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            return data ? JSON.parse(data) : { users: [], records: {} };
        } catch {
            return { users: [], records: {} };
        }
    }

    private saveDB(db: any) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    }

    async login(email: string, pass: string) {
        // Simulate network delay
        await new Promise(r => setTimeout(r, 800));
        
        const db = this.getDB();
        const user = db.users.find((u: any) => u.email === email && u.password === pass);
        
        if (!user) throw new Error("Credenciais inválidas ou usuário não encontrado.");
        
        return { 
            token: `mock_token_${user.id}_${Date.now()}`, 
            user: { id: user.id, name: user.name, email: user.email } 
        };
    }

    async register(name: string, email: string, pass: string) {
        await new Promise(r => setTimeout(r, 800));

        const db = this.getDB();
        if (db.users.find((u: any) => u.email === email)) throw new Error("Este email já possui uma conta.");
        
        const newUser = { id: Date.now().toString(), name, email, password: pass };
        db.users.push(newUser);
        
        // Initialize records with EXPLICIT zeros to trigger Onboarding logic correctly
        db.records[newUser.id] = { 
            profile: { 
                userName: name, 
                monthlyIncome: 0,
                fixedExpenses: 0,
                variableExpenses: 0,
                savings: 0,
                debts: 0
            }, 
            goals: [], 
            transactions: [] 
        };
        
        this.saveDB(db);
        
        return { 
            token: `mock_token_${newUser.id}_${Date.now()}`, 
            user: { id: newUser.id, name: newUser.name, email: newUser.email } 
        };
    }

    async syncGet(token: string) {
        await new Promise(r => setTimeout(r, 500));
        const userId = token.split('_')[2];
        if (!userId) throw new Error("Token inválido");

        const db = this.getDB();
        const userData = db.records[userId];
        
        if (!userData) return { profile: null, goals: [], transactions: [] };
        return userData;
    }

    async syncSave(token: string, payload: any) {
        const userId = token.split('_')[2];
        if (!userId) return; // Silent fail

        const db = this.getDB();
        const currentData = db.records[userId] || { profile: {}, goals: [], transactions: [] };

        db.records[userId] = {
            profile: { ...currentData.profile, ...payload.profile },
            goals: payload.goals || currentData.goals,
            transactions: payload.transactions || currentData.transactions
        };

        this.saveDB(db);
        return { success: true };
    }
}

const mockBackend = new MockBackend();

const getHeaders = () => {
    const token = localStorage.getItem('realizo_token');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
};

// Helper to determine if we should use Mock or Real API
// In this environment, we default to trying Mock if Real fails, or just Mock for stability.
const request = async (endpoint: string, method: string, body?: any) => {
    try {
        // 1. Try Real API with short timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 1000); // 1s timeout

        const res = await fetch(`${API_URL}${endpoint}`, {
            method,
            headers: getHeaders(),
            body: body ? JSON.stringify(body) : undefined,
            signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error || `Server error: ${res.status}`);
        }
        return res.json();

    } catch (error) {
        console.warn(`Real API unreachable (${endpoint}). Falling back to Local Cloud.`);
        
        // 2. Fallback to Mock Backend
        if (endpoint === '/auth/login') {
            return mockBackend.login(body.email, body.password);
        }
        if (endpoint === '/auth/register') {
            return mockBackend.register(body.name, body.email, body.password);
        }
        if (endpoint === '/sync') {
            const token = localStorage.getItem('realizo_token') || '';
            if (method === 'GET') return mockBackend.syncGet(token);
            if (method === 'POST') return mockBackend.syncSave(token, body);
        }
        
        throw error;
    }
};

export const api = {
  // --- AUTHENTICATION ---
  login: async (email: string, password: string) => {
    return request('/auth/login', 'POST', { email, password });
  },

  register: async (name: string, email: string, password: string) => {
    return request('/auth/register', 'POST', { name, email, password });
  },

  // --- DATA SYNC ---
  loadUserData: async () => {
      return request('/sync', 'GET');
  },

  saveUserData: async (profile: FinancialProfile, goals: Goal[], transactions: Transaction[]) => {
      const payload = { profile, goals, transactions };
      return request('/sync', 'POST', payload);
  }
};
