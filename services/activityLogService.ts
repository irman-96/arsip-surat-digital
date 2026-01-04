const LOG_KEY = 'activityLogs';
const MAX_LOGS = 100; // Keep the last 100 log entries

/**
 * Generates a consistent timestamp string.
 * @returns {string} Formatted timestamp.
 */
function getTimestamp(): string {
    return new Date().toLocaleString('id-ID', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

/**
 * Fetches logs from localStorage, handling potential parsing errors.
 * @returns {string[]} An array of log messages.
 */
export function getLogs(): string[] {
    try {
        const logsJSON = localStorage.getItem(LOG_KEY);
        // If logs exist, parse them, otherwise return an empty array.
        return logsJSON ? JSON.parse(logsJSON) : [];
    } catch (error) {
        console.error("Failed to parse activity logs from localStorage", error);
        // Return an empty array in case of an error.
        return [];
    }
}

/**
 * Adds a new log entry to localStorage.
 * @param {string} message The log message to add.
 */
export function addLog(message: string): void {
    const logs = getLogs();
    const newLog = `[${getTimestamp()}] ${message}`;

    // Add new log to the beginning of the array.
    const updatedLogs = [newLog, ...logs];

    // Trim the array if it exceeds the max size.
    if (updatedLogs.length > MAX_LOGS) {
        updatedLogs.splice(MAX_LOGS);
    }

    try {
        localStorage.setItem(LOG_KEY, JSON.stringify(updatedLogs));
    } catch (error) {
        console.error("Failed to save activity logs to localStorage", error);
    }
}

/**
 * Clears all activity logs from localStorage.
 */
export function clearLogs(): void {
    try {
        localStorage.removeItem(LOG_KEY);
    // FIX: Added curly braces to the catch block to correctly handle the error.
    } catch (error) {
        console.error("Failed to clear activity logs from localStorage", error);
    }
}