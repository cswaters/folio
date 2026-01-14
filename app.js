// Build Google Fonts URL from config
function buildGoogleFontsUrl(fonts) {
    const uniqueFonts = new Map();

    Object.values(fonts).forEach(font => {
        const key = font.family;
        if (!uniqueFonts.has(key)) {
            uniqueFonts.set(key, new Set());
        }
        font.weights.forEach(w => uniqueFonts.get(key).add(w));
    });

    const families = [];
    uniqueFonts.forEach((weights, family) => {
        const weightsStr = Array.from(weights).sort((a, b) => a - b).join(';');
        families.push(`family=${family.replace(/ /g, '+')}:wght@${weightsStr}`);
    });

    return `https://fonts.googleapis.com/css2?${families.join('&')}&display=swap`;
}

// Load fonts dynamically
function loadFonts(fonts) {
    return new Promise((resolve) => {
        const url = buildGoogleFontsUrl(fonts);
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = url;
        link.onload = resolve;
        link.onerror = resolve;
        document.head.appendChild(link);
    });
}

// Apply theme colors and fonts to CSS variables
function applyTheme(theme) {
    const root = document.documentElement;

    root.style.setProperty('--text-primary', theme.colors.textPrimary);
    root.style.setProperty('--text-secondary', theme.colors.textSecondary);
    root.style.setProperty('--border-color', theme.colors.borderColor);
    root.style.setProperty('--bg', theme.colors.background);
    root.style.setProperty('--accent', theme.colors.accent);

    root.style.setProperty('--font-heading', `'${theme.fonts.heading.family}', serif`);
    root.style.setProperty('--font-body', `'${theme.fonts.body.family}', serif`);
    root.style.setProperty('--font-mono', `'${theme.fonts.mono.family}', monospace`);
}

// Load configuration from JSON file
async function loadConfig() {
    try {
        const response = await fetch('config.json');
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Configuration error:', error);
        document.getElementById('content').innerHTML = `
            <div class="error">
                <h2>Configuration Error</h2>
                <p>Unable to load portfolio configuration.</p>
                <p style="margin-top: 16px;">
                    Please ensure <code>config.json</code> exists and is valid JSON.
                </p>
            </div>
        `;
        return null;
    }
}

// Render the portfolio HTML
function renderPortfolio(config) {
    const { profile, contact, links } = config;
    const container = document.getElementById('content');
    const fullName = `${profile.firstName} ${profile.lastName}`;

    let contactHtml = `<div><a href="mailto:${contact.email}">${contact.email}</a></div>`;
    if (contact.phone) {
        contactHtml += `<div><a href="tel:${contact.phone.replace(/\D/g, '')}">${contact.phone}</a></div>`;
    }
    if (contact.location) {
        contactHtml += `<div>${contact.location}</div>`;
    }

    container.innerHTML = `
        <header>
            <div class="photo-container">
                <img src="${profile.photo}" alt="${fullName}" class="photo">
            </div>
            <div class="header-content">
                <h1>${fullName}</h1>
                <div class="position">${profile.position}</div>
                <div class="contact">
                    ${contactHtml}
                </div>
            </div>
        </header>

        <section>
            <h2>About</h2>
            <div class="about-text">${profile.bio}</div>
        </section>

        <section>
            <h2>Work</h2>
            <ul class="links">
                ${links.map(link => `
                    <li class="link-item">
                        <div class="link-title">
                            <a href="${link.url}">${link.title}</a>
                        </div>
                        <div class="link-description">${link.description}</div>
                    </li>
                `).join('')}
            </ul>
        </section>

        <footer>
            Last updated ${new Date().getFullYear()}
        </footer>
    `;
}

// Initialize the application
async function init() {
    const config = await loadConfig();
    if (!config) return;

    await loadFonts(config.theme.fonts);
    applyTheme(config.theme);

    document.title = `${config.profile.firstName} ${config.profile.lastName} - Portfolio`;

    renderPortfolio(config);
}

init();
