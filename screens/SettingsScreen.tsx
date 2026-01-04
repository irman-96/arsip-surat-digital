
import React, { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Save, UserPlus, Users, Loader } from 'lucide-react';
import { User } from '../types';
import { getUsers, addUser } from '../services/sheetService';

interface SettingsScreenProps {
    onBack: () => void;
    onSaveUrl: (url: string) => void;
    currentUrl: string;
    appsScriptUrl: string;
}

const SettingsScreen: React.FC<SettingsScreenProps> = ({ onBack, onSaveUrl, currentUrl, appsScriptUrl }) => {
    const [url, setUrl] = useState(currentUrl);
    const [users, setUsers] = useState<User[]>([]);
    const [isLoadingUsers, setIsLoadingUsers] = useState(true);
    const [isAddingUser, setIsAddingUser] = useState(false);
    const [newUser, setNewUser] = useState({ username: '', password: '', role: 'user' });
    const [error, setError] = useState<string | null>(null);

    const fetchUsers = useCallback(async () => {
        if (!appsScriptUrl) {
            setError("URL Apps Script belum diatur. Silakan simpan URL terlebih dahulu.");
            setIsLoadingUsers(false);
            setUsers([]); // Clear users if URL is not set
            return;
        }
        setIsLoadingUsers(true);
        setError(null);
        try {
            const userList = await getUsers(appsScriptUrl);
            setUsers(userList);
        } catch (err: any) {
            setError(`Gagal memuat daftar pengguna: ${err.message}. Pastikan URL dan konfigurasi sheet sudah benar.`);
        } finally {
            setIsLoadingUsers(false);
        }
    }, [appsScriptUrl]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleUrlSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSaveUrl(url);
    };
    
    const handleNewUserChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setNewUser(prev => ({ ...prev, [name]: value }));
    };

    const handleAddUser = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newUser.username || !newUser.password) {
            alert("Username dan password tidak boleh kosong.");
            return;
        }
        if (!appsScriptUrl) {
            alert("Harap simpan URL Apps Script terlebih dahulu.");
            return;
        }
        setIsAddingUser(true);
        try {
            await addUser(appsScriptUrl, newUser);
            alert("Pengguna baru berhasil ditambahkan!");
            setNewUser({ username: '', password: '', role: 'user' });
            await fetchUsers(); // Refresh user list
        } catch (err: any) {
            alert(`Gagal menambah pengguna: ${err.message}`);
        } finally {
            setIsAddingUser(false);
        }
    };

    return (
        <div className="container mx-auto p-4 md:p-6 max-w-4xl">
            <div className="flex items-center mb-6">
                <button onClick={onBack} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 mr-4">
                    <ArrowLeft />
                </button>
                <h1 className="text-2xl font-bold">Pengaturan (Super Admin)</h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* General Settings */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md space-y-6">
                     <h2 className="text-xl font-semibold border-b pb-2">Pengaturan Umum</h2>
                    <form onSubmit={handleUrlSubmit}>
                        <div>
                            <label htmlFor="appsScriptUrl" className="block text-sm font-medium text-gray-700 dark:text-gray-300">URL Google Apps Script</label>
                            <input type="url" id="appsScriptUrl" name="appsScriptUrl" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://script.google.com/macros/s/.../exec"
                                className="mt-1 block w-full pl-3 pr-2 py-2 text-base border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md" />
                            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">URL ini digunakan untuk menghubungkan aplikasi dengan database Google Sheet Anda.</p>
                        </div>
                        <div className="pt-4 flex justify-end">
                            <button type="submit" className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700">
                                <Save size={18} className="-ml-1 mr-2" />
                                Simpan URL
                            </button>
                        </div>
                    </form>
                </div>

                {/* User Management */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md space-y-6">
                    <h2 className="text-xl font-semibold border-b pb-2">Manajemen Pengguna</h2>
                    
                    {/* Add User Form */}
                    <form onSubmit={handleAddUser} className="space-y-4">
                         <h3 className="font-medium">Tambah Pengguna Baru</h3>
                         <input type="text" name="username" placeholder="Username" value={newUser.username} onChange={handleNewUserChange} className="block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700" required />
                         <input type="password" name="password" placeholder="Password" value={newUser.password} onChange={handleNewUserChange} className="block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700" required />
                         <select name="role" value={newUser.role} onChange={handleNewUserChange} className="block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700">
                             <option value="user">User</option>
                             <option value="superadmin">Super Admin</option>
                         </select>
                         <button type="submit" disabled={isAddingUser || !appsScriptUrl} className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed">
                             {isAddingUser ? <Loader size={18} className="animate-spin mr-2" /> : <UserPlus size={18} className="mr-2" />}
                             {isAddingUser ? 'Menambahkan...' : 'Tambah Pengguna'}
                         </button>
                    </form>
                    
                    <div className="border-t pt-4">
                        <h3 className="font-medium mb-2 flex items-center"><Users size={18} className="mr-2" /> Daftar Pengguna</h3>
                        {isLoadingUsers ? (
                            <div className="flex items-center text-gray-500">
                                <Loader className="animate-spin mr-2" size={16} />
                                <span>Memuat pengguna...</span>
                            </div>
                        ) : error ? (
                            <p className="text-red-500 text-sm">{error}</p>
                        ) : (
                            <ul className="space-y-2 max-h-40 overflow-y-auto">
                                {users.length > 0 ? users.map(user => (
                                    <li key={user.username} className="flex justify-between items-center bg-gray-100 dark:bg-gray-700 p-2 rounded-md">
                                        <span>{user.username}</span>
                                        <span className={`px-2 py-0.5 text-xs rounded-full ${user.role === 'superadmin' ? 'bg-indigo-200 text-indigo-800' : 'bg-gray-200 text-gray-800'}`}>{user.role}</span>
                                    </li>
                                )) : (
                                    <li className="text-gray-500 text-sm">Tidak ada pengguna ditemukan.</li>
                                )}
                            </ul>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettingsScreen;
