
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Camera, RefreshCcw, Check, Zap, X, FilePlus, Trash2 } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { enhanceDocumentImage } from '../services/geminiService';
import LoadingSpinner from './LoadingSpinner';

interface CameraScannerProps {
    onScanComplete: (file: File) => void;
    onCancel: () => void;
}

const CameraScanner: React.FC<CameraScannerProps> = ({ onScanComplete, onCancel }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    
    const [scannedPages, setScannedPages] = useState<string[]>([]);
    const [currentPreview, setCurrentPreview] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);

    const stopStream = useCallback(() => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
    }, [stream]);
    
    const startCamera = useCallback(async () => {
        stopStream(); // Ensure any existing stream is stopped
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
            setStream(mediaStream);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }
        } catch (err) {
            console.error("Error accessing camera:", err);
            setError("Kamera tidak dapat diakses. Pastikan Anda telah memberikan izin.");
        }
    }, [stopStream]);

    useEffect(() => {
        startCamera();
        return () => {
            stopStream();
        };
    }, [startCamera, stopStream]);

    const captureImage = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            canvas.getContext('2d')?.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
            const dataUrl = canvas.toDataURL('image/jpeg');
            setCurrentPreview(dataUrl);
            stopStream();
        }
    };
    
    const retake = () => {
        setCurrentPreview(null);
        setError(null);
        startCamera();
    };
    
    const handleEnhance = async () => {
        if (!currentPreview) return;
        setIsLoading(true);
        setLoadingMessage('AI sedang memproses gambar...');
        setError(null);
        try {
            const base64Image = currentPreview.split(',')[1];
            const enhancedBase64 = await enhanceDocumentImage(base64Image, 'image/jpeg');
            setCurrentPreview(`data:image/png;base64,${enhancedBase64}`);
        } catch (err) {
            console.error("Error enhancing image:", err);
            setError("Gagal memproses gambar dengan AI. Coba lagi.");
        } finally {
            setIsLoading(false);
        }
    };
    
    const addPage = () => {
        if (currentPreview) {
            setScannedPages(prev => [...prev, currentPreview]);
            setCurrentPreview(null);
            startCamera();
        }
    };

    const deletePage = (index: number) => {
        setScannedPages(prev => prev.filter((_, i) => i !== index));
    }
    
    const generatePdfAndFinish = async () => {
        if (scannedPages.length === 0) return;
        
        setIsLoading(true);
        setLoadingMessage('Membuat file PDF...');
        
        try {
            // A4 size in points: 595.28 x 841.89
            const doc = new jsPDF('p', 'pt', 'a4');
            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();

            for (let i = 0; i < scannedPages.length; i++) {
                if (i > 0) {
                    doc.addPage();
                }
                const imgData = scannedPages[i];
                const img = new Image();
                img.src = imgData;
                await new Promise(resolve => { img.onload = resolve; });

                const imgWidth = img.width;
                const imgHeight = img.height;
                const ratio = Math.min(pageWidth / imgWidth, pageHeight / imgHeight);

                const newWidth = imgWidth * ratio;
                const newHeight = imgHeight * ratio;
                const x = (pageWidth - newWidth) / 2;
                const y = (pageHeight - newHeight) / 2;

                doc.addImage(imgData, 'PNG', x, y, newWidth, newHeight);
            }
            
            const pdfBlob = doc.output('blob');
            const pdfFile = new File([pdfBlob], `scan_${Date.now()}.pdf`, { type: 'application/pdf' });
            onScanComplete(pdfFile);

        } catch(err) {
            console.error("Error creating PDF:", err);
            setError("Gagal membuat file PDF. Silakan coba lagi.");
        } finally {
            setIsLoading(false);
        }
    }

    if (error) {
        return (
            <div className="text-center p-4 bg-red-100 dark:bg-red-900 border border-red-400 rounded-lg">
                <p className="text-red-700 dark:text-red-200">{error}</p>
                <button onClick={onCancel} className="mt-4 bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600">Tutup</button>
            </div>
        );
    }
    
    if (isLoading) {
        return <LoadingSpinner message={loadingMessage} />;
    }

    return (
        <div className="w-full h-full flex flex-col">
             <div className="relative flex-grow flex items-center justify-center bg-gray-900 rounded-t-lg">
                {currentPreview ? (
                     <img src={currentPreview} alt="Preview" className="max-h-full max-w-full object-contain" />
                ) : (
                    <video ref={videoRef} autoPlay playsInline className="w-full h-full object-contain"></video>
                )}
                <canvas ref={canvasRef} className="hidden"></canvas>
            </div>
            
            {/* Action Buttons */}
            <div className="bg-gray-100 dark:bg-gray-900 p-4 flex justify-center items-center space-x-4">
                {currentPreview ? (
                    <>
                        <button onClick={retake} className="flex items-center bg-yellow-500 text-white py-2 px-4 rounded-lg hover:bg-yellow-600 transition-colors"><RefreshCcw size={18} className="mr-2" /> Ulangi</button>
                        <button onClick={handleEnhance} className="flex items-center bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors"><Zap size={18} className="mr-2" /> Tingkatkan AI</button>
                        <button onClick={addPage} className="flex items-center bg-green-500 text-white py-2 px-4 rounded-lg hover:bg-green-600 transition-colors"><FilePlus size={18} className="mr-2" /> Tambah Halaman</button>
                    </>
                ) : (
                    <>
                        <button onClick={onCancel} className="p-3 bg-red-500 rounded-full text-white shadow-lg"><X /></button>
                        <button onClick={captureImage} className="p-4 bg-blue-500 rounded-full text-white shadow-lg animate-pulse"><Camera /></button>
                        <button onClick={generatePdfAndFinish} disabled={scannedPages.length === 0} className="p-3 bg-green-500 rounded-full text-white shadow-lg disabled:bg-gray-500 disabled:cursor-not-allowed"><Check /></button>
                    </>
                )}
            </div>

            {/* Thumbnail Gallery */}
            {scannedPages.length > 0 && (
                 <div className="bg-white dark:bg-gray-800 p-2 rounded-b-lg">
                    <h4 className="text-sm font-semibold mb-2 px-2">Halaman: {scannedPages.length}</h4>
                    <div className="flex space-x-2 overflow-x-auto pb-2">
                        {scannedPages.map((page, index) => (
                            <div key={index} className="relative flex-shrink-0 w-20 h-24 border-2 border-blue-500 rounded-md overflow-hidden">
                                <img src={page} alt={`Page ${index + 1}`} className="w-full h-full object-cover" />
                                <button onClick={() => deletePage(index)} className="absolute top-0 right-0 bg-red-500/80 text-white p-0.5 rounded-bl-md">
                                    <Trash2 size={14} />
                                </button>
                                <div className="absolute bottom-0 left-0 bg-black/50 text-white text-xs font-bold w-full text-center py-0.5">{index + 1}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default CameraScanner;
