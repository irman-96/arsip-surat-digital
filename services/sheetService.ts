
import { Surat, User } from '../types';

function fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            // remove "data:application/pdf;base64," prefix
            resolve(result.split(',')[1]);
        };
        reader.onerror = error => reject(error);
    });
}

export async function getDocuments(url: string): Promise<Surat[]> {
    const response = await fetch(`${url}?action=getDocuments`);
    if (!response.ok) {
        throw new Error('Network response was not ok');
    }
    const data = await response.json();
    if(data.status !== 'success') throw new Error(data.message);
    return data.documents;
}

export async function addDocument(url: string, surat: Omit<Surat, 'id' | 'tanggalInput' | 'fileUrl'>, file: File | null): Promise<void> {
    let fileData = null;
    if(file) {
        fileData = {
            base64: await fileToBase64(file),
            mimeType: file.type,
            name: file.name
        }
    }
    
    const payload = {
        action: 'addDocument',
        data: surat,
        file: fileData
    };

    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload),
        mode: 'cors',
    });
    
    const result = await response.json();
    if (result.status !== 'success') {
        throw new Error(result.message || 'Gagal menyimpan dokumen');
    }
}

export async function deleteDocument(url: string, id: string): Promise<void> {
    const payload = {
        action: 'deleteDocument',
        data: { id }
    };

    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload),
        mode: 'cors',
    });
    
    const result = await response.json();
    if (result.status !== 'success') {
        throw new Error(result.message || 'Gagal menghapus dokumen');
    }
}


export async function loginUser(url: string, username: string, password: string):Promise<User> {
    const payload = { action: 'login', username, password };
    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload),
        mode: 'cors',
    });
    const result = await response.json();
    if(result.status !== 'success') {
        throw new Error(result.message || 'Login gagal');
    }
    return result.user;
}

export async function getUsers(url: string): Promise<User[]> {
    const response = await fetch(`${url}?action=getUsers`);
    if (!response.ok) {
        throw new Error('Network response was not ok');
    }
    const data = await response.json();
     if(data.status !== 'success') throw new Error(data.message);
    return data.users;
}

export async function addUser(url: string, newUser: any): Promise<void> {
    const payload = { action: 'addUser', data: newUser };
     const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload),
        mode: 'cors',
    });
    const result = await response.json();
    if (result.status !== 'success') {
        throw new Error(result.message || 'Gagal menambah pengguna');
    }
}
