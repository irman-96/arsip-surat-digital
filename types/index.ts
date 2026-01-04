
export enum JenisSurat {
    MASUK = 'Surat Masuk',
    KELUAR = 'Surat Keluar',
    NOTA_DINAS = 'Nota Dinas',
    MEMO_DINAS = 'Memo Dinas',
    DISPOSISI = 'Disposisi',
    LAINNYA = 'Dokumen Lainnya'
}

export interface Surat {
    id: string;
    jenisSurat: JenisSurat;
    nomorSurat: string;
    tanggalSurat: string; // YYYY-MM-DD
    tanggalDiterima?: string; // YYYY-MM-DD
    pengirim: string;
    penerima: string;
    perihal: string;
    keterangan: string;
    fileUrl: string; // URL to the PDF file in Google Drive
    tanggalInput: string; // YYYY-MM-DD
    userInput: string;
}

export interface User {
    username: string;
    role: 'superadmin' | 'user';
}

export interface UnsyncedSurat {
    id: number; // timestamp for local ID
    surat: Omit<Surat, 'id' | 'tanggalInput' | 'userInput' | 'fileUrl'>;
    file: File;
}