
import React from 'react';
import { Archive, ArrowDownCircle, ArrowUpCircle, FileText } from 'lucide-react';

interface StatCardProps {
    icon: React.ReactNode;
    title: string;
    value: number;
    color: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon, title, value, color }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md flex items-center space-x-4">
        <div className={`p-3 rounded-full ${color}`}>
            {icon}
        </div>
        <div>
            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">{title}</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{value}</p>
        </div>
    </div>
);


interface DashboardStatsProps {
    total: number;
    masuk: number;
    keluar: number;
    lainnya: number;
}

const DashboardStats: React.FC<DashboardStatsProps> = ({ total, masuk, keluar, lainnya }) => {
    return (
        <div className="mb-6">
             <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4">Ringkasan</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                    icon={<Archive size={24} className="text-white" />} 
                    title="Total Dokumen" 
                    value={total} 
                    color="bg-blue-500" 
                />
                <StatCard 
                    icon={<ArrowDownCircle size={24} className="text-white" />} 
                    title="Surat Masuk" 
                    value={masuk} 
                    color="bg-green-500" 
                />
                <StatCard 
                    icon={<ArrowUpCircle size={24} className="text-white" />} 
                    title="Surat Keluar" 
                    value={keluar} 
                    color="bg-red-500" 
                />
                <StatCard 
                    icon={<FileText size={24} className="text-white" />} 
                    title="Dokumen Lainnya" 
                    value={lainnya} 
                    color="bg-yellow-500" 
                />
            </div>
        </div>
    );
};

export default DashboardStats;
