// Frontend JavaScript
document.addEventListener('DOMContentLoaded', () => {
    const statusEl = document.getElementById('status');
    const testBtn = document.getElementById('testBtn');

    testBtn.addEventListener('click', async () => {
        try {
            const response = await fetch('/api/health');
            const data = await response.json();
            statusEl.textContent = data.message;
            statusEl.style.background = '#d4edda';
            statusEl.style.color = '#155724';
        } catch (error) {
            statusEl.textContent = 'Error connecting to API';
            statusEl.style.background = '#f8d7da';
            statusEl.style.color = '#721c24';
        }
    });
});
