const themeButton = document.getElementById('theme-toggle');

function updateButtonText(theme) {
    themeButton.textContent = theme === 'dark'
        ? 'Light theme'
        : 'Dark theme';
}

themeButton.addEventListener('click', async () => {
    try {
        const response = await fetch('/api/toggle-theme', {
            method: 'POST'
        });

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const data = await response.json();

        document.body.className = data.theme;
        updateButtonText(data.theme);
    } catch (error) {
        console.error('Error:', error);
    }
});