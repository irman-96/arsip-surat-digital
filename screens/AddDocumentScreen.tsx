
import React, { useState, useRef } from 'react';
import { Surat, JenisSurat } from '../types';
import { ArrowLeft, Upload, Camera, FileText, X, Loader } from 'lucide-react';
import CameraScanner from '../components/CameraScanner';

interface AddDocumentScreenProps {
    onBack: () => void;
    onSave: (surat: Omit<Surat, 'id' | 'tanggalInput' | 'userInput' | 'fileUrl'>, file: File) => void;
    isSaving: boolean;
}

const AddDocumentScreen: React.FC<AddDocumentScreenProps> = ({ onBack, onSave, isSaving }) => {
    const [formData, setFormData] = useState({
        jenisSurat: JenisSurat.MASUK,
        nomorSurat: '',
        tanggalSurat: new Date().toISOString().split('T')[0],
        tanggalDiterima: new Date().toISOString().split('T')[0],
        pengirim: '',
        penerima: '',
        perihal: '',
        keterangan: '',
    });
    const [file, setFile] = useState<File | null>(null);
    const [isScanning, setIsScanning] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };
    
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleScanComplete = (scannedFile: File) => {
        setFile(scannedFile);
        setIsScanning(false);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(!file) {
            alert("Harap unggah atau pindai file dokumen.");
            return;
        }
        onSave(formData, file);
    };
    
    if (isScanning) {
        return (
            <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4">
                 <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl">
                    <CameraScanner onScanComplete={handleScanComplete} onCancel={() => setIsScanning(false)} />
                 </div>
            </div>
        );
    }
    
    return (
        <div className="container mx-auto p-4 md:p-6 max-w-2xl">
            <div className="flex items-center mb-6">
                <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 mr-4">
                    <ArrowLeft />
                </button>
                <h1 className="text-2xl font-bold">Tambah Dokumen Baru</h1>
            </div>

            <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md space-y-6">
                <div>
                    <label htmlFor="jenisSurat" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Jenis Surat</label>
                    <select id="jenisSurat" name="jenisSurat" value={formData.jenisSurat} onChange={handleInputChange} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md" required>
                        {Object.values(JenisSurat).map(jenis => <option key={jenis} value={jenis}>{jenis}</option>)}
                    </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label htmlFor="tanggalSurat" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Tanggal Surat</label>
                        <input type="date" id="tanggalSurat" name="tanggalSurat" value={formData.tanggalSurat} onChange={handleInputChange} className="mt-1 block w-full pl-3 pr-2 py-2 text-base border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md" required />
                    </div>
                     <div>
                        <label htmlFor="tanggalDiterima" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Tanggal Diterima</label>
                        <input type="date" id="tanggalDiterima" name="tanggalDiterima" value={formData.tanggalDiterima} onChange={handleInputChange} className="mt-1 block w-full pl-3 pr-2 py-2 text-base border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md" required />
                    </div>
                </div>

                <div>
                    <label htmlFor="nomorSurat" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Nomor Surat</label>
                    <input type="text" id="nomorSurat" name="nomorSurat" value={formData.nomorSurat} onChange={handleInputChange} className="mt-1 block w-full pl-3 pr-2 py-2 text-base border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md" required />
                </div>
                
                <div>
                    <label htmlFor="perihal" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Perihal</label>
                    <input type="text" id="perihal" name="perihal" value={formData.perihal} onChange={handleInputChange} className="mt-1 block w-full pl-3 pr-2 py-2 text-base border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md" required />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label htmlFor="pengirim" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Pengirim</label>
                        <input type="text" id="pengirim" name="pengirim" value={formData.pengirim} onChange={handleInputChange} className="mt-1 block w-full pl-3 pr-2 py-2 text-base border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md" required />
                    </div>
                    <div>
                        <label htmlFor="penerima" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Penerima</label>
                        <input type="text" id="penerima" name="penerima" value={formData.penerima} onChange={handleInputChange} className="mt-1 block w-full pl-3 pr-2 py-2 text-base border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md" required />
                    </div>
                </div>

                <div>
                    <label htmlFor="keterangan" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Keterangan</label>
                    <textarea id="keterangan" name="keterangan" rows={3} value={formData.keterangan} onChange={handleInputChange} className="mt-1 block w-full pl-3 pr-2 py-2 text-base border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"></textarea>
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">File Dokumen</label>
                    {file ? (
                        <div className="flex items-center justify-between p-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
                           <div className="flex items-center space-x-2 truncate">
                             <FileText className="text-gray-500" />
                             <span className="text-sm truncate">{file.name}</span>
                           </div>
                           <button onClick={() => setFile(null)} className="p-1 text-red-500 hover:text-red-700"><X size={18}/></button>
                        </div>
                    ) : (
                        <div className="flex space-x-4">
                            <input type="file" accept="application/pdf,image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                            <button type="button" onClick={() => fileInputRef.current?.click()} className="flex-1 flex items-center justify-center space-x-2 py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                <Upload size={18} />
                                <span>Unggah File</span>
                            </button>
                            <button type="button" onClick={() => setIsScanning(true)} className="flex-1 flex items-center justify-center space-x-2 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">
                                <Camera size={18} />
                                <span>Pindai Dokumen</span>
                            </button>
                        </div>
                    )}
                </div>

                <div className="pt-4 flex justify-end space-x-3">
                    <button type="button" onClick={onBack} disabled={isSaving} className="bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-100 py-2 px-4 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 disabled:opacity-50">Batal</button>
                    <button type="submit" disabled={isSaving} className="bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 flex items-center justify-center w-36 disabled:bg-blue-400 disabled:cursor-not-allowed">
                        {isSaving ? <><Loader size={18} className="animate-spin mr-2"/> Menyimpan...</> : 'Simpan Dokumen'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AddDocumentScreen;
