
import React, { useState, useMemo } from 'react';
import { Surat, JenisSurat, User } from '../types';
import DocumentCard from '../components/DocumentCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { Plus, Search, RefreshCw, ArrowLeft } from 'lucide-react';
import { deleteDocument } from '../services/sheetService';

interface DocumentListScreenProps {
    documents: Surat[];
    category: string | null;
    onBack: () => void;
    onAddDocument: () => void;
    isLoading: boolean;
    error: string | null;
    refreshDocuments: () => void;
    currentUser: User | null;
    appsScriptUrl: string;
}

const DocumentListScreen: React.FC<DocumentListScreenProps> = ({ documents, category, onBack, onAddDocument, isLoading, error, refreshDocuments, currentUser, appsScriptUrl }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isDeleting, setIsDeleting] = useState<string | null>(null); // Track ID of deleting doc

    const { filteredDocuments, categoryTitle } = useMemo(() => {
        let categoryDocs: Surat[] = [];
        let title = "Daftar Arsip Dokumen";

        const otherDocsTypes = [JenisSurat.NOTA_DINAS, JenisSurat.MEMO_DINAS, JenisSurat.DISPOSISI, JenisSurat.LAINNYA];

        if (category === JenisSurat.MASUK) {
            categoryDocs = documents.filter(doc => doc.jenisSurat === JenisSurat.MASUK);
            title = "Daftar Surat Masuk";
        } else if (category === JenisSurat.KELUAR) {
            categoryDocs = documents.filter(doc => doc.jenisSurat === JenisSurat.KELUAR);
            title = "Daftar Surat Keluar";
        } else if (category === 'LAINNYA_GROUP') {
            categoryDocs = documents.filter(doc => otherDocsTypes.includes(doc.jenisSurat));
            title = "Daftar Dokumen Lainnya";
        } else {
            categoryDocs = documents; // Fallback to all documents
        }

        const finalFiltered = categoryDocs.filter(doc =>
            doc.perihal.toLowerCase().includes(searchTerm.toLowerCase()) ||
            doc.nomorSurat.toLowerCase().includes(searchTerm.toLowerCase()) ||
            doc.pengirim.toLowerCase().includes(searchTerm.toLowerCase()) ||
            doc.penerima.toLowerCase().includes(searchTerm.toLowerCase())
        );

        return { filteredDocuments: finalFiltered, categoryTitle: title };
    }, [documents, category, searchTerm]);

    const handleDeleteDocument = async (id: string) => {
        if (!appsScriptUrl) {
            alert("URL Apps Script tidak valid.");
            return;
        }
        if (window.confirm('Apakah Anda yakin ingin menghapus dokumen ini secara permanen? Aksi ini tidak bisa dibatalkan.')) {
            setIsDeleting(id);
            try {
                await deleteDocument(appsScriptUrl, id);
                alert('Dokumen berhasil dihapus.');
                await refreshDocuments(); // Re-fetch and update the list
            } catch (err: any) {
                alert(`Gagal menghapus dokumen: ${err.message}`);
            } finally {
                setIsDeleting(null);
            }
        }
    };


    return (
        <div className="pb-24"> {/* Add padding to bottom to avoid FAB overlapping content */}
            <div className="bg-white dark:bg-gray-800 shadow-md p-4 sticky top-0 z-10">
                <div className="container mx-auto">
                    <div className="flex items-center mb-4">
                        <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 mr-2">
                            <ArrowLeft />
                        </button>
                        <h1 className="text-xl md:text-2xl font-bold">{categoryTitle}</h1>
                    </div>
                     <div className="flex flex-col sm:flex-row gap-4">
                        <div className="relative flex-grow">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                            <input
                                type="text"
                                placeholder="Cari di dalam kategori ini..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            />
                        </div>
                        <button onClick={refreshDocuments} disabled={isLoading} className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 flex items-center justify-center space-x-2 transition-colors disabled:opacity-50">
                            <RefreshCw size={18} className={isLoading ? 'animate-spin' : ''} />
                            <span>Segarkan</span>
                        </button>
                    </div>
                </div>
            </div>

            <div className="container mx-auto p-4 md:p-6">
                {error && (
                     <div className="bg-red-100 dark:bg-red-900 border-l-4 border-red-500 text-red-700 dark:text-red-200 p-4 mb-4 rounded-r-lg" role="alert">
                        <p className="font-bold">Error</p>
                        <p>{error}</p>
                    </div>
                )}
                
                {isLoading ? (
                    <LoadingSpinner />
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredDocuments.length > 0 ? (
                            filteredDocuments.map(surat => (
                                <DocumentCard 
                                    key={surat.id} 
                                    surat={surat} 
                                    onClick={() => window.open(surat.fileUrl, '_blank')}
                                    userRole={currentUser?.role}
                                    onDelete={handleDeleteDocument}
                                    isDeleting={isDeleting === surat.id}
                                />
                            ))
                        ) : (
                            <div className="col-span-full text-center py-10">
                                <p className="text-gray-500 dark:text-gray-400">
                                    {documents.length > 0 ? 'Tidak ada dokumen yang cocok dengan pencarian Anda.' : 'Belum ada dokumen. Klik tombol + untuk menambahkan.'}
                                </p>
                            </div>
                        )}
                    </div>
                )}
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

export default DocumentListScreen;
