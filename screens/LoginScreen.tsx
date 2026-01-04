
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { LogIn, User, Key, Archive } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

interface LoginScreenProps {
    onLogin: (username: string, password: string) => Promise<any>;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);
        try {
            await onLogin(username, password);
            // On success, the App component will handle the screen transition
        } catch (err: any) {
            const errorMessage = err.message || '';
            
            // Check for specific, known error messages to display directly to the user.
            if (errorMessage === 'Username atau password salah' || errorMessage.includes('URL server belum diatur')) {
                setError(errorMessage);
            } else {
                // For generic errors (network issues, etc.), show a user-friendly message.
                console.error("Login error:", err); // Log the technical error for developers
                setError("Terjadi kesalahan. Periksa koneksi internet Anda dan coba lagi.");
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-gray-100 dark:bg-gray-900 p-4 transition-colors duration-500">
            <main className="flex-grow flex items-center justify-center">
                <motion.div 
                    initial={{ opacity: 0, y: -50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                    className="w-full max-w-md"
                >
                    <div className="bg-white dark:bg-gray-800 shadow-2xl rounded-2xl overflow-hidden">
                        <div className="p-8">
                            <div className="text-center mb-8">
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ delay: 0.2, type: 'spring', stiffness: 260, damping: 20 }}
                                >
                                    <Archive className="mx-auto h-16 w-16 text-blue-600 dark:text-blue-400" />
                                </motion.div>
                                <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mt-4">Arsip Surat Digital</h1>
                                <p className="text-gray-500 dark:text-gray-400 mt-2">Silakan masuk untuk melanjutkan</p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <motion.div 
                                    initial={{ opacity: 0, x: -20 }} 
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.4, duration: 0.5 }}
                                    className="relative"
                                >
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Username"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
                                        required
                                    />
                                </motion.div>

                                <motion.div 
                                    initial={{ opacity: 0, x: -20 }} 
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.5, duration: 0.5 }}
                                    className="relative"
                                >
                                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="password"
                                        placeholder="Password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
                                        required
                                    />
                                </motion.div>
                                
                                {error && (
                                    <motion.p 
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="text-red-500 text-sm text-center"
                                    >
                                        {error}
                                    </motion.p>
                                )}
                                
                                <motion.div
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ delay: 0.6, duration: 0.5 }}
                                >
                                    <button
                                        type="submit"
                                        disabled={isLoading}
                                        className="w-full flex justify-center items-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg focus:outline-none focus:shadow-outline transition duration-300 transform hover:scale-105 disabled:bg-blue-400 disabled:cursor-not-allowed"
                                    >
                                        {isLoading ? <LoadingSpinner message="" /> : <><LogIn className="mr-2" /> Masuk</>}
                                    </button>
                                </motion.div>
                            </form>
                        </div>
                    </div>
                </motion.div>
            </main>
            <footer className="text-center p-4 text-xs text-gray-500 dark:text-gray-400">
                &copy;2026 Bisa, Kudu Bisa
            </footer>
        </div>
    );
};

export default LoginScreen;
