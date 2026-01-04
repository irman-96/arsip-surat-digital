
import React from 'react';
import { Settings, LogOut, Sun, Moon } from 'lucide-react';
import { User } from '../types';

interface HeaderProps {
    title: string;
    user: User;
    onOpenSettings: () => void;
    onLogout: () => void;
    theme: 'light' | 'dark';
    onToggleTheme: () => void;
}

const Header: React.FC<HeaderProps> = ({ title, user, onOpenSettings, onLogout, theme, onToggleTheme }) => {
    return (
        <header className="bg-white dark:bg-gray-800 shadow-md p-4 sticky top-0 z-10">
            <div className="container mx-auto flex justify-between items-center">
                <h1 className="text-xl md:text-2xl font-bold text-blue-600 dark:text-blue-400">{title}</h1>
                <div className="flex items-center space-x-2 md:space-x-4">
                    <span className="text-sm text-gray-600 dark:text-gray-300 hidden sm:block">
                        Selamat datang, <span className="font-bold">{user.username}</span>
                    </span>
                    
                    <button onClick={onToggleTheme} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors" aria-label="Toggle theme">
                        {theme === 'dark' ? <Sun className="text-yellow-400" /> : <Moon className="text-gray-600 dark:text-gray-300" />}
                    </button>

                    {user.role === 'superadmin' && (
                         <button onClick={onOpenSettings} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors" aria-label="Open settings">
                            <Settings className="text-gray-600 dark:text-gray-300" />
                        </button>
                    )}
                    <button onClick={onLogout} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors" aria-label="Logout">
                        <LogOut className="text-red-500" />
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;
