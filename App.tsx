
import React, { useState, useEffect, useCallback } from 'react';
import HomeScreen from './screens/HomeScreen';
import AddDocumentScreen from './screens/AddDocumentScreen';
import SettingsScreen from './screens/SettingsScreen';
import LoginScreen from './screens/LoginScreen';
import DocumentListScreen from './screens/DocumentListScreen';
import CategorySelectionScreen from './screens/CategorySelectionScreen';
import UnsyncedScreen from './screens/UnsyncedScreen';
import ActivityLogScreen from './screens/ActivityLogScreen';
import WelcomePopup from './components/WelcomePopup';
import { Surat, JenisSurat, User, UnsyncedSurat } from './types';
import { getDocuments as fetchDocuments, addDocument as saveDocument, loginUser } from './services/sheetService';
import * as idbService from './services/idbService';
import * as activityLogService from './services/activityLogService';
import LoadingSpinner from './components/LoadingSpinner';

const MOCK_SURAT: Surat[] = [
    // ... (mock data remains the same)
];

type Screen = 'home' | 'add' | 'settings' | 'list' | 'category' | 'unsynced' | 'activity';
type Theme = 'light' | 'dark';

export default function App() {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [screen, setScreen] = useState<Screen>('home');
    const [documents, setDocuments] = useState<Surat[]>([]);
    const [unsyncedDocuments, setUnsyncedDocuments] = useState<UnsyncedSurat[]>([]);
    const [isAppLoading, setIsAppLoading] = useState(true);
    const [isDataLoading, setIsDataLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [appsScriptUrl, setAppsScriptUrl] = useState<string>(() => localStorage.getItem('appsScriptUrl') || '');
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [welcomeUser, setWelcomeUser] = useState<string | null>(null);
    const [theme, setTheme] = useState<Theme>(() => {
        if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            return 'dark';
        }
        return 'light';
    });

    useEffect(() => {
        const root = window.document.documentElement;
        if (theme === 'dark') {
            root.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            root.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }, [theme]);

    const handleThemeToggle = () => {
        setTheme(prevTheme => prevTheme === 'dark' ? 'light' : 'dark');
    };

    const loadUnsyncedDocuments = async () => {
        const items = await idbService.getUnsyncedDocuments();
        setUnsyncedDocuments(items);
    };

    useEffect(() => {
        const savedUser = sessionStorage.getItem('currentUser');
        if (savedUser) {
            setCurrentUser(JSON.parse(savedUser));
        }
        loadUnsyncedDocuments();
        setIsAppLoading(false);
    }, []);

    const loadDocuments = useCallback(async () => {
        if (!appsScriptUrl) {
            setDocuments(MOCK_SURAT);
            return;
        }
        setIsDataLoading(true);
        setError(null);
        try {
            const data = await fetchDocuments(appsScriptUrl);
            setDocuments(data);
        } catch (err) {
            setError('Gagal memuat dokumen. Pastikan URL Apps Script benar dan coba lagi.');
            setDocuments(MOCK_SURAT);
        } finally {
            setIsDataLoading(false);
        }
    }, [appsScriptUrl]);
    
    useEffect(() => {
        if (currentUser) {
            loadDocuments();
        }
    }, [currentUser, loadDocuments]);

    const handleLogin = async (username: string, password: string): Promise<User> => {
        // Hardcoded local superadmin for initial setup
        if (username === 'superadmin' && password === 'admin') {
            const user: User = { username: 'superadmin', role: 'superadmin' };
            sessionStorage.setItem('currentUser', JSON.stringify(user));
            setCurrentUser(user);
            setWelcomeUser(user.username);
            return user;
        }
        // For any other user, the Apps Script URL must be set
        if (!appsScriptUrl) {
             throw new Error("Login Gagal: URL server belum diatur. Hanya 'superadmin' yang dapat masuk untuk mengkonfigurasi URL.");
        }
        const user = await loginUser(appsScriptUrl, username, password);
        sessionStorage.setItem('currentUser', JSON.stringify(user));
        setCurrentUser(user);
        setWelcomeUser(user.username);
        return user;
    };

    const handleLogout = () => {
        sessionStorage.removeItem('currentUser');
        setCurrentUser(null);
        setDocuments([]);
        setScreen('home');
    };

    const handleSaveDocument = async (surat: Omit<Surat, 'id' | 'tanggalInput' | 'userInput' | 'fileUrl'>, file: File) => {
        if (!appsScriptUrl) {
             alert('Harap atur URL Google Apps Script di Pengaturan terlebih dahulu.');
             setScreen('settings');
             return;
        }
        
        setIsSaving(true);
        const localId = Date.now();
        const unsyncedItem = { id: localId, surat, file };
        await idbService.addUnsyncedDocument(unsyncedItem);
        setUnsyncedDocuments(prev => [...prev, unsyncedItem]);

        try {
            const newDoc = {...surat, userInput: currentUser?.username || 'unknown'};
            await saveDocument(appsScriptUrl, newDoc, file);
            
            await idbService.deleteUnsyncedDocument(localId);
            setUnsyncedDocuments(prev => prev.filter(item => item.id !== localId));
            
            await loadDocuments();
            activityLogService.addLog(`Dokumen "${surat.nomorSurat}" berhasil disinkronkan.`);
            alert('Dokumen berhasil disimpan dan disinkronkan.');

        } catch (err) {
            activityLogService.addLog(`Gagal sinkronisasi "${surat.nomorSurat}". Disimpan lokal.`);
            alert('Gagal menyinkronkan dokumen. Dokumen telah disimpan secara lokal dan dapat disinkronkan nanti dari menu "Sinkronisasi Tertunda".');
        } finally {
            setIsSaving(false);
            setScreen('category');
        }
    };
    
    const handleRetrySync = async (itemToSync: UnsyncedSurat) => {
        try {
            const newDoc = {...itemToSync.surat, userInput: currentUser?.username || 'unknown'};
            await saveDocument(appsScriptUrl, newDoc, itemToSync.file);

            await idbService.deleteUnsyncedDocument(itemToSync.id);
            setUnsyncedDocuments(prev => prev.filter(item => item.id !== itemToSync.id));
            
            await loadDocuments();
            activityLogService.addLog(`Sinkronisasi ulang "${itemToSync.surat.nomorSurat}" berhasil.`);
            alert(`Dokumen "${itemToSync.surat.nomorSurat}" berhasil disinkronkan.`);

        } catch (err) {
            activityLogService.addLog(`Gagal sinkronisasi ulang "${itemToSync.surat.nomorSurat}".`);
            alert(`Gagal menyinkronkan dokumen. Silakan periksa koneksi internet Anda dan coba lagi.`);
        }
    };
    
    const handleDeleteUnsynced = async (id: number) => {
        if (confirm('Apakah Anda yakin ingin menghapus item ini secara permanen? Aksi ini tidak dapat dibatalkan.')) {
            await idbService.deleteUnsyncedDocument(id);
            setUnsyncedDocuments(prev => prev.filter(item => item.id !== id));
        }
    };
    
    const handleSaveSettings = (url: string) => {
        localStorage.setItem('appsScriptUrl', url);
        setAppsScriptUrl(url);
        alert("Pengaturan URL berhasil disimpan.");
    };
    
    const handleSelectCategory = (category: string) => {
        setSelectedCategory(category);
        setScreen('list');
    };

    if (isAppLoading) {
        return <div className="min-h-screen flex items-center justify-center"><LoadingSpinner message="Memuat aplikasi..." /></div>;
    }
    
    if (!currentUser) {
        return (
            <>
                <LoginScreen onLogin={handleLogin} />
            </>
        );
    }

    const renderScreen = () => {
        switch (screen) {
            case 'add':
                return <AddDocumentScreen onBack={() => setScreen('category')} onSave={handleSaveDocument} isSaving={isSaving} />;
            case 'settings':
                return currentUser.role === 'superadmin' ? <SettingsScreen onBack={() => setScreen('home')} onSaveUrl={handleSaveSettings} currentUrl={appsScriptUrl} appsScriptUrl={appsScriptUrl}/> : null;
            case 'category':
                 return <CategorySelectionScreen documents={documents} onSelectCategory={handleSelectCategory} onBack={() => setScreen('home')}/>;
            case 'list':
                return <DocumentListScreen documents={documents} category={selectedCategory} onBack={() => setScreen('category')} onAddDocument={() => setScreen('add')} isLoading={isDataLoading} error={error} refreshDocuments={loadDocuments} currentUser={currentUser} appsScriptUrl={appsScriptUrl}/>;
            case 'unsynced':
                return <UnsyncedScreen unsyncedItems={unsyncedDocuments} onBack={() => setScreen('home')} onRetry={handleRetrySync} onDelete={handleDeleteUnsynced} />;
            case 'activity':
                return <ActivityLogScreen onBack={() => setScreen('home')} />;
            case 'home':
            default:
                return <HomeScreen user={currentUser} documents={documents} onAddDocument={() => setScreen('add')} onOpenSettings={() => setScreen('settings')} onLogout={handleLogout} onNavigateToCategory={() => setScreen('category')} unsyncedCount={unsyncedDocuments.length} onNavigateToUnsynced={() => setScreen('unsynced')} onNavigateToActivity={() => setScreen('activity')} theme={theme} onToggleTheme={handleThemeToggle} />;
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-gray-100 dark:bg-gray-900 transition-colors duration-300">
            {welcomeUser && <WelcomePopup username={welcomeUser} onClose={() => setWelcomeUser(null)} />}
            <main className="flex-grow">{renderScreen()}</main>
            <footer className="text-center p-4 text-xs text-gray-500 dark:text-gray-400">&copy;2026 Bisa, Kudu Bisa</footer>
        </div>
    );
}
