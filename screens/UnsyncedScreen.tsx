
import React, { useState } from 'react';
import { UnsyncedSurat } from '../types';
import { ArrowLeft, RefreshCw, Trash2, FileText } from 'lucide-react';

interface UnsyncedScreenProps {
    unsyncedItems: UnsyncedSurat[];
    onBack: () => void;
    onRetry: (item: UnsyncedSurat) => Promise<void>;
    onDelete: (id: number) => void;
}

const UnsyncedScreen: React.FC<UnsyncedScreenProps> = ({ unsyncedItems, onBack, onRetry, onDelete }) => {
    const [syncingId, setSyncingId] = useState<number | null>(null);

    const handleRetryClick = async (item: UnsyncedSurat) => {
        setSyncingId(item.id);
        await onRetry(item);
        setSyncingId(null);
    };

    return (
        <div className="container mx-auto p-4 md:p-6 max-w-4xl">
            <div className="flex items-center mb-6">
                <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 mr-4">
                    <ArrowLeft />
                </button>
                <h1 className="text-2xl font-bold">Sinkronisasi Tertunda</h1>
            </div>
            
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
                {unsyncedItems.length === 0 ? (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-8">Semua dokumen sudah tersinkronisasi.</p>
                ) : (
                    <div className="space-y-4">
                        {unsyncedItems.map(item => (
                            <div key={item.id} className="p-4 border dark:border-gray-700 rounded-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div className="flex-grow truncate">
                                    <p className="font-bold truncate" title={item.surat.nomorSurat}>{item.surat.nomorSurat}</p>
                                    <p className="text-sm text-gray-600 dark:text-gray-400 truncate" title={item.surat.perihal}>{item.surat.perihal}</p>
                                    <div className="flex items-center text-xs text-gray-500 dark:text-gray-500 mt-1">
                                        <FileText size={14} className="mr-1" />
                                        <span>{item.file.name}</span>
                                    </div>
                                </div>
                                <div className="flex-shrink-0 flex items-center gap-2">
                                    <button 
                                        onClick={() => handleRetryClick(item)} 
                                        disabled={syncingId === item.id}
                                        className="p-2 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:bg-gray-400 flex items-center"
                                    >
                                        <RefreshCw size={18} className={syncingId === item.id ? 'animate-spin' : ''} />
                                    </button>
                                    <button 
                                        onClick={() => onDelete(item.id)} 
                                        disabled={syncingId === item.id}
                                        className="p-2 bg-red-500 text-white rounded-md hover:bg-red-600 disabled:opacity-50"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default UnsyncedScreen;
