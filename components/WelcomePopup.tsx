
import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle } from 'lucide-react';

interface WelcomePopupProps {
    username: string;
    onClose: () => void;
}

const WelcomePopup: React.FC<WelcomePopupProps> = ({ username, onClose }) => {

    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, 3000); // Popup disappears after 3 seconds

        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <AnimatePresence>
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.7, y: 50 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.8, y: -50 }}
                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                    className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 text-center max-w-sm w-full"
                >
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.2, type: 'spring', stiffness: 260, damping: 15 }}
                    >
                        <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
                    </motion.div>
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mt-4">Login Berhasil!</h2>
                    <p className="text-gray-600 dark:text-gray-300 mt-2 text-lg">
                        Selamat Datang, <span className="font-bold">{username}</span>!
                    </p>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default WelcomePopup;
