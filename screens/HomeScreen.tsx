
import React, { useMemo } from 'react';
import { Surat, JenisSurat, User } from '../types';
import Header from '../components/Header';
import DashboardStats from '../components/DashboardStats';
import DocumentTypeChart from '../components/DocumentTypeChart';
import { Plus, Archive, CloudOff, History } from 'lucide-react';

interface HomeScreenProps {
    user: User;
    documents: Surat[];
    onAddDocument: () => void;
    onOpenSettings: () => void;
    onLogout: () => void;
    onNavigateToCategory: () => void;
    unsyncedCount: number;
    onNavigateToUnsynced: () => void;
    onNavigateToActivity: () => void;
    theme: 'light' | 'dark';
    onToggleTheme: () => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ user, documents, onAddDocument, onOpenSettings, onLogout, onNavigateToCategory, unsyncedCount, onNavigateToUnsynced, onNavigateToActivity, theme, onToggleTheme }) => {
    
    const dashboardData = useMemo(() => {
        // ... (data calculation logic remains the same)
        const stats = { total: documents.length, masuk: 0, keluar: 0, lainnya: 0 };
        const chartDataMap = new Map<JenisSurat, number>();
        documents.forEach(doc => {
            chartDataMap.set(doc.jenisSurat, (chartDataMap.get(doc.jenisSurat) || 0) + 1);
            if (doc.jenisSurat === JenisSurat.MASUK) stats.masuk++;
            else if (doc.jenisSurat === JenisSurat.KELUAR) stats.keluar++;
            else stats.lainnya++;
        });
        const chartColors: { [key in JenisSurat]?: string } = {
            [JenisSurat.MASUK]: 'bg-blue-500', [JenisSurat.KELUAR]: 'bg-green-500', [JenisSurat.NOTA_DINAS]: 'bg-yellow-500',
            [JenisSurat.MEMO_DINAS]: 'bg-purple-500', [JenisSurat.DISPOSISI]: 'bg-red-500', [JenisSurat.LAINNYA]: 'bg-gray-500',
        };
        const chartData = Array.from(chartDataMap.entries())
            .map(([label, value]) => ({ label, value, color: chartColors[label] || 'bg-gray-400' }))
            .sort((a, b) => b.value - a.value);
        return { stats, chartData };
    }, [documents]);

    return (
        <div>
            <Header title="Dashboard Arsip" user={user} onOpenSettings={onOpenSettings} onLogout={onLogout} theme={theme} onToggleTheme={onToggleTheme} />

            <div className="container mx-auto p-4 md:p-6">
                <DashboardStats 
                    total={dashboardData.stats.total}
                    masuk={dashboardData.stats.masuk}
                    keluar={dashboardData.stats.keluar}
                    lainnya={dashboardData.stats.lainnya}
                />
                
                <DocumentTypeChart data={dashboardData.chartData} />
                
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md mt-6">
                    <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4">Akses Cepat</h2>
                    <div className="space-y-4">
                        <button 
                            onClick={onNavigateToCategory} 
                            className="w-full px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center justify-center space-x-3 transition-colors font-semibold text-lg"
                        >
                            <Archive size={22} />
                            <span>Lihat Seluruh Arsip</span>
                        </button>
                         <button 
                            onClick={onNavigateToActivity} 
                            className="w-full px-4 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 flex items-center justify-center space-x-3 transition-colors font-semibold text-lg"
                        >
                            <History size={22} />
                            <span>Riwayat Aktivitas</span>
                        </button>
                        {unsyncedCount > 0 && (
                             <button 
                                onClick={onNavigateToUnsynced} 
                                className="w-full px-4 py-3 bg-amber-500 text-white rounded-lg hover:bg-amber-600 flex items-center justify-center space-x-3 transition-colors font-semibold text-lg relative"
                            >
                                <CloudOff size={22} />
                                <span>Sinkronisasi Tertunda</span>
                                <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center">
                                    {unsyncedCount}
                                </span>
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <button
                onClick={onAddDocument}
                className="fixed bottom-20 right-6 bg-blue-600 hover:bg-blue-700 text-white rounded-full p-4 shadow-lg transition-transform transform hover:scale-110"
                aria-label="Tambah Dokumen Baru"
            >
                <Plus size={24} />
            </button>
        </div>
    );
};

export default HomeScreen;
