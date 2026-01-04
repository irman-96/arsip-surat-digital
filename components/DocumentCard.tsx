
import React from 'react';
import { Surat, JenisSurat } from '../types';
import { FileText, ArrowRight, User, Calendar, Download, UserCheck, Trash2, Loader } from 'lucide-react';

interface DocumentCardProps {
    surat: Surat;
    onClick: () => void;
    userRole?: 'superadmin' | 'user';
    onDelete?: (id: string) => void;
    isDeleting?: boolean;
}

const DocumentCard: React.FC<DocumentCardProps> = ({ surat, onClick, userRole, onDelete, isDeleting }) => {
    const getJenisSuratColor = (jenis: JenisSurat) => {
        switch (jenis) {
            case JenisSurat.MASUK: return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
            case JenisSurat.KELUAR: return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
            case JenisSurat.NOTA_DINAS: return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
            case JenisSurat.MEMO_DINAS: return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
            case JenisSurat.DISPOSISI: return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
            default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
        }
    };

    return (
        <div 
            onClick={onClick}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 cursor-pointer overflow-hidden transform hover:-translate-y-1 flex flex-col h-full">
            <div className="p-5 flex-grow">
                <div className="flex justify-between items-start mb-3">
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getJenisSuratColor(surat.jenisSurat)}`}>
                        {surat.jenisSurat}
                    </span>
                     <div className="text-xs text-gray-500 dark:text-gray-400 text-right">
                        <div className="flex items-center justify-end">
                            <Calendar size={14} className="mr-1"/>
                            <span>{new Date(surat.tanggalSurat).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                        </div>
                        {surat.tanggalDiterima && (
                            <div className="flex items-center justify-end mt-1">
                                <Download size={14} className="mr-1 text-green-600 dark:text-green-400"/>
                                <span>{new Date(surat.tanggalDiterima).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                            </div>
                        )}
                    </div>
                </div>
                <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 truncate mb-1" title={surat.nomorSurat}>
                    {surat.nomorSurat}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm h-10 overflow-hidden" title={surat.perihal}>
                    {surat.perihal}
                </p>
                <div className="border-t border-gray-200 dark:border-gray-700 my-4"></div>
                <div className="text-xs text-gray-500 dark:text-gray-400 space-y-2">
                    <div className="flex items-center">
                        <User size={14} className="mr-2"/>
                        <span className="font-semibold mr-1">Dari:</span>
                        <span className="truncate">{surat.pengirim}</span>
                    </div>
                    <div className="flex items-center">
                         <ArrowRight size={14} className="mr-2"/>
                        <span className="font-semibold mr-1">Untuk:</span>
                        <span className="truncate">{surat.penerima}</span>
                    </div>
                </div>
            </div>
             <div className="border-t border-gray-200 dark:border-gray-700 px-5 py-3 flex justify-between items-center text-xs text-gray-500 dark:text-gray-400">
                <div className="flex items-center truncate">
                    <UserCheck size={14} className="mr-2 text-indigo-500 flex-shrink-0"/>
                    <span className="font-semibold mr-1">Input:</span>
                    <span className="truncate font-medium">{surat.userInput}</span>
                </div>
                {userRole === 'superadmin' && onDelete && (
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onDelete(surat.id);
                        }}
                        disabled={isDeleting}
                        className="p-1.5 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0 ml-2"
                        aria-label="Hapus dokumen"
                    >
                        {isDeleting ? <Loader size={16} className="animate-spin" /> : <Trash2 size={16} />}
                    </button>
                )}
            </div>
        </div>
    );
};

export default DocumentCard;
