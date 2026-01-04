
import React, { useState, useEffect } from 'react';
import { ArrowLeft, History, Trash2, CheckCircle, XCircle } from 'lucide-react';
import * as activityLogService from '../services/activityLogService';

interface ActivityLogScreenProps {
    onBack: () => void;
}

const ActivityLogScreen: React.FC<ActivityLogScreenProps> = ({ onBack }) => {
    const [logs, setLogs] = useState<string[]>([]);

    useEffect(() => {
        setLogs(activityLogService.getLogs());
    }, []);

    const handleClearLogs = () => {
        if (confirm('Apakah Anda yakin ingin menghapus semua riwayat aktivitas? Aksi ini tidak dapat dibatalkan.')) {
            activityLogService.clearLogs();
            setLogs([]);
        }
    };

    const getLogIcon = (log: string) => {
        if (log.toLowerCase().includes('berhasil')) {
            return <CheckCircle className="text-green-500 flex-shrink-0" size={20} />;
        }
        if (log.toLowerCase().includes('gagal')) {
            return <XCircle className="text-red-500 flex-shrink-0" size={20} />;
        }
        return <History className="text-gray-500 flex-shrink-0" size={20} />;
    };

    return (
        <div className="container mx-auto p-4 md:p-6 max-w-4xl">
            <div className="flex items-center justify-between mb-6">
                 <div className="flex items-center">
                    <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 mr-4">
                        <ArrowLeft />
                    </button>
                    <h1 className="text-2xl font-bold">Riwayat Aktivitas</h1>
                 </div>
                 {logs.length > 0 && (
                     <button 
                        onClick={handleClearLogs}
                        className="flex items-center space-x-2 text-sm text-red-500 hover:text-red-700 dark:hover:text-red-400"
                    >
                        <Trash2 size={16} />
                        <span>Bersihkan Riwayat</span>
                    </button>
                 )}
            </div>
            
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
                {logs.length === 0 ? (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-8">Belum ada aktivitas yang tercatat.</p>
                ) : (
                    <ul className="space-y-3">
                        {logs.map((log, index) => (
                            <li key={index} className="p-3 bg-gray-50 dark:bg-gray-700/50 border-l-4 border-gray-300 dark:border-gray-600 rounded-r-lg flex items-start gap-4">
                                {getLogIcon(log)}
                                <p className="text-sm text-gray-700 dark:text-gray-300">{log}</p>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
};

export default ActivityLogScreen;
