
// Google Apps Script Code
// Deploy this script as a web app.
// IMPORTANT: In your Google Sheet, create TWO sheets: 
// 1. A sheet named exactly "dokumen".
// 2. A new sheet named exactly "userData".

// In the "dokumen" sheet, set these columns:
// id, jenisSurat, nomorSurat, tanggalSurat, tanggalDiterima, pengirim, penerima, perihal, keterangan, fileUrl, tanggalInput, userInput

// In the "userData" sheet, set these columns:
// username, password, role

// WARNING: Storing passwords in plain text is highly insecure. 
// This is for demonstration purposes only. In a real-world application, 
// use a secure authentication provider (like Firebase Auth, Auth0) or hash and salt passwords on a secure server.

const SHEET_ID = 'YOUR_GOOGLE_SHEET_ID'; // Replace with your Google Sheet ID (e.g., '1ggWlXF5PbuiV-BixAQcBQH03hzkblFPFfn2fSn-UAHE')
const FOLDER_ID = 'YOUR_GOOGLE_DRIVE_FOLDER_ID'; // Replace with your Google Drive Folder ID (e.g., '1VacJLFexfZMJGuJpJFsTmCocL0y1h1eR')

const ss = SpreadsheetApp.openById(SHEET_ID);
const docSheet = ss.getSheetByName('dokumen'); // Correctly reference the documents sheet by name
const userSheet = ss.getSheetByName('userData'); // Correctly reference the user data sheet by name
const driveFolder = DriveApp.getFolderById(FOLDER_ID);

function doGet(e) {
  const action = e.parameter.action;
  let response;

  switch(action) {
    case 'getDocuments':
      response = getDocuments();
      break;
    case 'getUsers':
      response = getUsers();
      break;
    default:
      response = { status: 'error', message: 'Invalid GET action' };
      break;
  }
  
  return ContentService.createTextOutput(JSON.stringify(response))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  let response;
  try {
    const requestData = JSON.parse(e.postData.contents);
    const action = requestData.action;

    switch(action) {
      case 'addDocument':
        response = addDocument(requestData);
        break;
      // FIX: Added missing deleteDocument case to handle deletion requests from the frontend.
      case 'deleteDocument':
        response = deleteDocument(requestData);
        break;
      case 'login':
        response = handleLogin(requestData);
        break;
      case 'addUser':
        response = handleAddUser(requestData);
        break;
      default:
        response = { status: 'error', message: 'Invalid POST action' };
        break;
    }
  } catch (error) {
    response = { status: 'error', message: error.message, stack: error.stack };
  }
  
  return ContentService.createTextOutput(JSON.stringify(response))
    .setMimeType(ContentService.MimeType.JSON);
}

// --- Document Functions ---

function getDocuments() {
  if (!docSheet) return { status: 'error', message: 'Sheet "dokumen" tidak ditemukan.' };
  const headers = docSheet.getRange(1, 1, 1, docSheet.getLastColumn()).getValues()[0];
  const lastRow = docSheet.getLastRow();
  if (lastRow < 2) return { status: 'success', documents: [] }; // No data rows
  
  const data = docSheet.getRange(2, 1, lastRow - 1, docSheet.getLastColumn()).getValues();
  
  const documents = data.map(row => {
    let doc = {};
    headers.forEach((header, index) => {
      if (row[index] instanceof Date) {
        doc[header] = row[index].toISOString().split('T')[0];
      } else {
        doc[header] = row[index];
      }
    });
    return doc;
  });

  return { status: 'success', documents };
}

function addDocument(request) {
  if (!docSheet) return { status: 'error', message: 'Sheet "dokumen" tidak ditemukan.' };
  const data = request.data;
  const fileInfo = request.file;
  let fileUrl = '';

  if (fileInfo) {
    const decodedFile = Utilities.base64Decode(fileInfo.base64);
    const blob = Utilities.newBlob(decodedFile, fileInfo.mimeType, fileInfo.name);
    const file = driveFolder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    fileUrl = file.getUrl();
  }

  const newId = 'SUR-' + new Date().getTime();
  const today = new Date().toISOString().split('T')[0];
  const userInput = data.userInput || 'unknown';

  const newRow = [ newId, data.jenisSurat, data.nomorSurat, data.tanggalSurat, data.tanggalDiterima || '', data.pengirim, data.penerima, data.perihal, data.keterangan, fileUrl, today, userInput ];
  docSheet.appendRow(newRow);

  return { status: 'success', message: 'Document added successfully', id: newId };
}

// FIX: Added the deleteDocument function to handle document deletion.
function deleteDocument(request) {
  if (!docSheet) return { status: 'error', message: 'Sheet "dokumen" tidak ditemukan.' };
  const { id } = request.data;
  if (!id) return { status: 'error', message: 'ID dokumen tidak disediakan.' };
  
  const data = docSheet.getDataRange().getValues();
  // Start from 1 to skip header
  for (let i = 1; i < data.length; i++) {
    // Assuming ID is in the first column (A)
    if (data[i][0] == id) {
      docSheet.deleteRow(i + 1); // +1 because sheet rows are 1-indexed
      return { status: 'success', message: 'Dokumen berhasil dihapus.' };
    }
  }
  
  return { status: 'error', message: 'Dokumen dengan ID tersebut tidak ditemukan.' };
}

// --- User & Auth Functions ---

function handleLogin(request) {
  if (!userSheet) return { status: 'error', message: 'Sheet "userData" tidak ditemukan.' };
  const { username, password } = request;
  const users = userSheet.getDataRange().getValues();
  
  // Skip header row by starting loop at 1
  for (let i = 1; i < users.length; i++) {
    const row = users[i];
    // Assuming columns are: username, password, role
    if (row[0] === username && row[1] == password) { // Use == for potential number/string mismatch from sheets
      return { status: 'success', user: { username: row[0], role: row[2] } };
    }
  }
  
  return { status: 'error', message: 'Username atau password salah' };
}

function getUsers() {
    if (!userSheet) return { status: 'error', message: 'Sheet "userData" tidak ditemukan.' };
    const usersData = userSheet.getDataRange().getValues();
    const users = [];
    // Skip header row
    if (usersData.length < 2) return { status: 'success', users: [] };
    
    for(let i = 1; i < usersData.length; i++) {
        // Assuming columns are: username, password, role
        // We only return non-sensitive data
        if (usersData[i][0]) { // Ensure username is not empty
            users.push({
                username: usersData[i][0],
                role: usersData[i][2]
            });
        }
    }
    return { status: 'success', users };
}

function handleAddUser(request) {
    if (!userSheet) return { status: 'error', message: 'Sheet "userData" tidak ditemukan.' };
    const { username, password, role } = request.data;
    const users = userSheet.getDataRange().getValues();

    // Check if user already exists
    for (let i = 1; i < users.length; i++) {
        if (users[i][0] === username) {
            return { status: 'error', message: 'Username sudah ada' };
        }
    }

    userSheet.appendRow([username, password, role]);
    return { status: 'success', message: 'Pengguna berhasil ditambahkan' };
}
