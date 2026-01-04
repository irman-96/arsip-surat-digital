
import React, { useMemo } from 'react';
import { Surat, JenisSurat } from '../types';
import { ArrowLeft, ArrowDownCircle, ArrowUpCircle, FileText, ChevronRight } from 'lucide-react';

interface CategorySelectionScreenProps {
    documents: Surat[];
    onSelectCategory: (category: string) => void;
    onBack: () => void;
}

const CategoryCard = ({ icon, title, count, color, onClick }: { icon: React.ReactNode, title: string, count: number, color: string, onClick: () => void }) => (
    <div onClick={onClick} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md hover:shadow-xl hover:border-blue-500 border-2 border-transparent transition-all duration-300 cursor-pointer flex justify-between items-center transform hover:scale-105">
        <div className="flex items-center">
            <div className={`p-3 rounded-full mr-4 ${color}`}>
                {icon}
            </div>
            <div>
                <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">{title}</h3>
                <p className="text-gray-500 dark:text-gray-400">{count} dokumen</p>
            </div>
        </div>
        <ChevronRight className="text-gray-400" />
    </div>
);

const CategorySelectionScreen: React.FC<CategorySelectionScreenProps> = ({ documents, onSelectCategory, onBack }) => {

    const categoryCounts = useMemo(() => {
        const counts = {
            masuk: 0,
            keluar: 0,
            lainnya: 0,
        };
        const otherDocsTypes = [JenisSurat.NOTA_DINAS, JenisSurat.MEMO_DINAS, JenisSurat.DISPOSISI, JenisSurat.LAINNYA];
        
        documents.forEach(doc => {
            if (doc.jenisSurat === JenisSurat.MASUK) {
                counts.masuk++;
            } else if (doc.jenisSurat === JenisSurat.KELUAR) {
                counts.keluar++;
            } else if (otherDocsTypes.includes(doc.jenisSurat)) {
                counts.lainnya++;
            }
        });

        return counts;
    }, [documents]);

    return (
        <div className="container mx-auto p-4 md:p-6 max-w-2xl">
            <div className="flex items-center mb-6">
                <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 mr-4">
                    <ArrowLeft />
                </button>
                <h1 className="text-2xl font-bold">Pilih Kategori Arsip</h1>
            </div>

            <div className="space-y-4">
                <CategoryCard 
                    icon={<ArrowDownCircle size={24} className="text-white" />}
                    title="Surat Masuk"
                    count={categoryCounts.masuk}
                    color="bg-green-500"
                    onClick={() => onSelectCategory(JenisSurat.MASUK)}
                />
                <CategoryCard 
                    icon={<ArrowUpCircle size={24} className="text-white" />}
                    title="Surat Keluar"
                    count={categoryCounts.keluar}
                    color="bg-red-500"
                    onClick={() => onSelectCategory(JenisSurat.KELUAR)}
                />
                <CategoryCard 
                    icon={<FileText size={24} className="text-white" />}
                    title="Dokumen Lainnya"
                    count={categoryCounts.lainnya}
                    color="bg-yellow-500"
                    onClick={() => onSelectCategory('LAINNYA_GROUP')}
                />
            </div>
        </div>
    );
};

export default CategorySelectionScreen;
