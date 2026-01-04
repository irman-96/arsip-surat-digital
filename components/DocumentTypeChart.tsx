
import React from 'react';

interface ChartData {
    label: string;
    value: number;
    color: string;
}

interface DocumentTypeChartProps {
    data: ChartData[];
}

const DocumentTypeChart: React.FC<DocumentTypeChartProps> = ({ data }) => {
    const maxValue = Math.max(...data.map(item => item.value), 1); // use 1 to avoid division by zero

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md mb-6">
            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">Distribusi Jenis Dokumen</h3>
            <div className="space-y-4">
                {data.length > 0 ? data.map(item => (
                    <div key={item.label} className="grid grid-cols-3 items-center gap-4">
                        <span className="col-span-1 text-sm text-gray-600 dark:text-gray-300 truncate pr-2">{item.label}</span>
                        <div className="col-span-2 flex items-center">
                            <div className="flex-grow bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                                <div
                                    className={`${item.color} h-4 rounded-full transition-all duration-500 ease-out`}
                                    style={{ width: `${(item.value / maxValue) * 100}%` }}
                                ></div>
                            </div>
                            <span className="ml-3 w-8 text-right text-sm font-semibold text-gray-800 dark:text-gray-100">{item.value}</span>
                        </div>
                    </div>
                )) : (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-4">Data tidak cukup untuk menampilkan grafik.</p>
                )}
            </div>
        </div>
    );
};

export default DocumentTypeChart;
