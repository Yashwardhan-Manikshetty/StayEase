import api from '../services/api';

/**
 * Fetches a PDF as a Blob URL using the existing axios instance (handles auth & CORS).
 * Returns an object URL string that can be opened or downloaded.
 */
async function fetchPdfBlobUrl(endpoint) {
    const response = await api.get(endpoint, {
        responseType: 'blob',
        headers: {
            // Override axios default 'application/json' Accept for PDF
            'Accept': 'application/pdf, */*',
        },
    });

    // Check if the server accidentally sent an error JSON instead of PDF
    if (response.data.type === 'application/json') {
        const text = await response.data.text();
        throw new Error(text || 'Server returned error instead of PDF');
    }

    return window.URL.createObjectURL(
        new Blob([response.data], { type: 'application/pdf' })
    );
}

/**
 * Opens a PDF in a new browser tab.
 */
export async function viewPdf(endpoint) {
    const url = await fetchPdfBlobUrl(endpoint);
    const tab = window.open(url, '_blank');
    if (!tab) {
        // Fallback: if popup blocked, try creating a link
        const a = document.createElement('a');
        a.href = url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }
    // Keep URL alive long enough for the new tab to load the PDF
    setTimeout(() => window.URL.revokeObjectURL(url), 120000);
}

/**
 * Triggers a browser file download for a PDF.
 */
export async function downloadPdf(endpoint, filename) {
    const url = await fetchPdfBlobUrl(endpoint);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || 'document.pdf';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => window.URL.revokeObjectURL(url), 10000);
}
