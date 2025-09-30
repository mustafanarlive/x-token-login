// Message display function
function showMessage(text, type = 'info') {
    const messageEl = document.getElementById('message');
    messageEl.textContent = text;
    messageEl.className = `message ${type} show`;
    setTimeout(() => {
        messageEl.classList.remove('show');
    }, 3000);
}

// Update status
function updateStatus(text) {
    const statusEl = document.getElementById('statusText');
    statusEl.textContent = text;

    // Set color based on status
    statusEl.className = '';
    if (text.includes('✅')) {
        statusEl.className = 'connected';
    } else if (text.includes('⚠️') || text.includes('❌')) {
        statusEl.className = 'warning';
    } else if (text.includes('💾')) {
        statusEl.className = 'saved';
    }
}

// Change section
function showSection(sectionId) {
    document.querySelectorAll('.token-section').forEach(section => {
        section.classList.remove('active');
    });
    if (sectionId) {
        document.getElementById(sectionId).classList.add('active');
        document.getElementById('mainSection').style.display = 'none';
    } else {
        document.getElementById('mainSection').style.display = 'block';
    }
}

// Get tokens
document.getElementById('getTokenBtn').addEventListener('click', async () => {
    const spinner = document.getElementById('getTokenSpinner');
    spinner.classList.add('show');

    try {
        // Chrome extension API usage
        if (typeof chrome !== 'undefined' && chrome.tabs) {
            // Find X.com tabs
            const xTabs = await chrome.tabs.query({
                url: ['https://*.x.com/*', 'https://*.twitter.com/*']
            });

            if (xTabs.length === 0) {
                showMessage('Please open X.com first', 'error');
                spinner.classList.remove('show');
                return;
            }

            // Use the first X.com tab
            const targetTab = xTabs[0];

            // Get cookies with Chrome API
            const xCookies = await chrome.cookies.getAll({ domain: '.x.com' });
            const twitterCookies = await chrome.cookies.getAll({ domain: '.twitter.com' });
            const allCookies = [...xCookies, ...twitterCookies];

            let ct0 = null;
            let auth = null;
            let username = 'unknown';

            allCookies.forEach(cookie => {
                if (cookie.name === 'ct0' && !ct0) ct0 = cookie.value;
                if (cookie.name === 'auth_token' && !auth) auth = cookie.value;
                if (cookie.name === 'twid' && cookie.value) {
                    const match = cookie.value.match(/u%3D(\d+)/);
                    if (match) {
                        username = 'User_' + match[1].substring(0, 4);
                    }
                }
            });

            // Try to get username from the page
            if (targetTab) {
                try {
                    const results = await chrome.scripting.executeScript({
                        target: { tabId: targetTab.id },
                        func: () => {
                            let username = null;

                            // Try different methods to get username
                            const profileLink = document.querySelector('[data-testid="AppTabBar_Profile_Link"]');
                            if (profileLink && profileLink.href) {
                                const match = profileLink.href.match(/\/([\w]+)$/);
                                if (match) username = match[1];
                            }

                            if (!username) {
                                const accountButton = document.querySelector('[aria-label*="Account menu"]');
                                if (accountButton) {
                                    const text = accountButton.textContent;
                                    const match = text.match(/@([\w]+)/);
                                    if (match) username = match[1];
                                }
                            }

                            return username;
                        }
                    });

                    if (results[0] && results[0].result) {
                        username = results[0].result;
                    }
                } catch (e) {
                    console.log('Username could not be retrieved:', e);
                }
            }

            if (ct0 && auth) {
                document.getElementById('ct0Display').textContent = ct0;
                document.getElementById('authDisplay').textContent = auth;
                document.getElementById('formattedDisplay').textContent = `${ct0}:${auth}`;

                // Save tokens
                await chrome.storage.local.set({
                    savedTokens: { ct0, auth, username }
                });

                showSection('tokenDisplay');
                updateStatus(`✅ Tokens retrieved (@${username})`);
                showMessage(`Tokens successfully extracted! (@${username})`, 'success');
            } else {
                // Log cookies for debugging
                console.log('Found cookies:', allCookies.map(c => c.name));

                showMessage('Tokens not found. Make sure you are logged in on X.com.', 'error');
                updateStatus('⚠️ You need to log in to X.com');
            }
        } else {
            showMessage('This feature only works as a Chrome extension', 'info');
        }
    } catch (error) {
        showMessage('Error occurred while retrieving tokens: ' + error.message, 'error');
        console.error('Token extraction error:', error);
    } finally {
        spinner.classList.remove('show');
    }
});

// Manual entry
document.getElementById('manualBtn').addEventListener('click', () => {
    showSection('manualSection');
});

// Parse formatted token
document.getElementById('parseFormattedBtn').addEventListener('click', () => {
    const formatted = document.getElementById('formattedInput').value.trim();

    if (!formatted) {
        showMessage('Please enter a formatted token', 'error');
        return;
    }

    const [ct0, auth] = formatted.split(':');

    if (ct0 && auth) {
        document.getElementById('ct0Input').value = ct0.trim();
        document.getElementById('authInput').value = auth.trim();
        showMessage('Token successfully parsed!', 'success');
    } else {
        showMessage('Invalid format. Must be in ct0:auth format', 'error');
    }
});

// Manual login
document.getElementById('loginManualBtn').addEventListener('click', async () => {
    const ct0 = document.getElementById('ct0Input').value.trim();
    const auth = document.getElementById('authInput').value.trim();
    const spinner = document.getElementById('loginSpinner');

    if (!ct0 || !auth) {
        showMessage('Please enter both tokens', 'error');
        return;
    }

    spinner.classList.add('show');

    try {
        if (typeof chrome !== 'undefined' && chrome.cookies) {
            // Clear existing cookies
            await chrome.cookies.remove({
                url: 'https://x.com',
                name: 'ct0'
            });

            await chrome.cookies.remove({
                url: 'https://x.com',
                name: 'auth_token'
            });

            // Set new cookies
            await chrome.cookies.set({
                url: 'https://x.com',
                name: 'ct0',
                value: ct0,
                domain: '.x.com',
                path: '/',
                secure: true,
                httpOnly: false,
                sameSite: 'lax'
            });

            await chrome.cookies.set({
                url: 'https://x.com',
                name: 'auth_token',
                value: auth,
                domain: '.x.com',
                path: '/',
                secure: true,
                httpOnly: true,
                sameSite: 'lax'
            });

            // Also set for Twitter.com
            await chrome.cookies.set({
                url: 'https://twitter.com',
                name: 'ct0',
                value: ct0,
                domain: '.twitter.com',
                path: '/',
                secure: true,
                httpOnly: false,
                sameSite: 'lax'
            });

            await chrome.cookies.set({
                url: 'https://twitter.com',
                name: 'auth_token',
                value: auth,
                domain: '.twitter.com',
                path: '/',
                secure: true,
                httpOnly: true,
                sameSite: 'lax'
            });

            // Save tokens
            chrome.storage.local.set({ savedTokens: { ct0, auth } });

            showMessage('✅ Cookies set! Opening X.com...', 'success');
            updateStatus('✅ Logged in');

            // Open or refresh X.com
            setTimeout(async () => {
                const tabs = await chrome.tabs.query({ url: ['https://*.x.com/*', 'https://*.twitter.com/*'] });

                if (tabs.length > 0) {
                    // Reload and activate existing X.com tab
                    await chrome.tabs.reload(tabs[0].id);
                    await chrome.tabs.update(tabs[0].id, { active: true });
                } else {
                    // Open a new tab
                    await chrome.tabs.create({ url: 'https://x.com/home' });
                }

                // Close popup
                window.close();
            }, 1000);
        } else {
            showMessage('This feature only works as a Chrome extension', 'info');
        }
    } catch (error) {
        showMessage('Error occurred during login: ' + error.message, 'error');
        console.error('Login error:', error);
    } finally {
        spinner.classList.remove('show');
    }
});

// Copy formatted token
document.getElementById('copyFormattedBtn').addEventListener('click', () => {
    const formatted = document.getElementById('formattedDisplay').textContent;

    if (formatted === '-') {
        showMessage('No token to copy', 'error');
        return;
    }

    navigator.clipboard.writeText(formatted).then(() => {
        showMessage('Token copied to clipboard!', 'success');
    }).catch(() => {
        // Fallback method
        const textarea = document.createElement('textarea');
        textarea.value = formatted;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showMessage('Token copied to clipboard!', 'success');
    });
});

// Login with extracted tokens
document.getElementById('loginWithExtractedBtn').addEventListener('click', async () => {
    const ct0 = document.getElementById('ct0Display').textContent;
    const auth = document.getElementById('authDisplay').textContent;

    if (ct0 === '-' || auth === '-') {
        showMessage('No valid token found', 'error');
        return;
    }

    try {
        if (typeof chrome !== 'undefined' && chrome.cookies) {
            showMessage('🔄 Setting cookies...', 'info');

            // Clear existing cookies
            try {
                await chrome.cookies.remove({ url: 'https://x.com', name: 'ct0' });
                await chrome.cookies.remove({ url: 'https://x.com', name: 'auth_token' });
                await chrome.cookies.remove({ url: 'https://twitter.com', name: 'ct0' });
                await chrome.cookies.remove({ url: 'https://twitter.com', name: 'auth_token' });
            } catch (e) {
                console.log('Cookie removal error (normal):', e);
            }

            // Set cookies for X.com
            const ct0Cookie = await chrome.cookies.set({
                url: 'https://x.com',
                name: 'ct0',
                value: ct0,
                domain: '.x.com',
                path: '/',
                secure: true,
                httpOnly: false,
                sameSite: 'lax'
            });

            const authCookie = await chrome.cookies.set({
                url: 'https://x.com',
                name: 'auth_token',
                value: auth,
                domain: '.x.com',
                path: '/',
                secure: true,
                httpOnly: true,
                sameSite: 'lax'
            });

            // Also set for Twitter.com
            await chrome.cookies.set({
                url: 'https://twitter.com',
                name: 'ct0',
                value: ct0,
                domain: '.twitter.com',
                path: '/',
                secure: true,
                httpOnly: false,
                sameSite: 'lax'
            });

            await chrome.cookies.set({
                url: 'https://twitter.com',
                name: 'auth_token',
                value: auth,
                domain: '.twitter.com',
                path: '/',
                secure: true,
                httpOnly: true,
                sameSite: 'lax'
            });

            console.log('Cookies set:', { ct0Cookie, authCookie });

            showMessage('✅ Login successful! Opening X.com...', 'success');

            // Open or reload X.com tab
            setTimeout(async () => {
                const tabs = await chrome.tabs.query({ url: ['https://*.x.com/*', 'https://*.twitter.com/*'] });

                if (tabs.length > 0) {
                    await chrome.tabs.reload(tabs[0].id, { bypassCache: true });
                    await chrome.tabs.update(tabs[0].id, { active: true });
                } else {
                    await chrome.tabs.create({ url: 'https://x.com/home' });
                }

                // Close popup
                window.close();
            }, 1000);
        } else {
            showMessage('This feature only works as a Chrome extension', 'info');
        }
    } catch (error) {
        showMessage('Error occurred during login: ' + error.message, 'error');
        console.error('Login error:', error);
    }
});

// Back buttons
document.getElementById('backFromDisplayBtn').addEventListener('click', () => {
    showSection(null);
});

document.getElementById('backFromManualBtn').addEventListener('click', () => {
    showSection(null);
});

// Export tokens
document.getElementById('exportBtn').addEventListener('click', async () => {
    try {
        if (typeof chrome !== 'undefined' && chrome.storage) {
            const data = await chrome.storage.local.get('savedTokens');

            if (data.savedTokens) {
                const exportData = {
                    ...data.savedTokens,
                    exportDate: new Date().toISOString()
                };

                const blob = new Blob([JSON.stringify(exportData, null, 2)], {
                    type: 'application/json'
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `x_tokens_${Date.now()}.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);

                showMessage('Tokens exported!', 'success');
            } else {
                showMessage('No saved tokens found', 'error');
            }
        } else {
            showMessage('This feature only works as a Chrome extension', 'info');
        }
    } catch (error) {
        showMessage('Export failed: ' + error.message, 'error');
        console.error('Export error:', error);
    }
});

// Clear tokens
document.getElementById('clearBtn').addEventListener('click', async () => {
    if (!confirm('Are you sure you want to delete saved tokens?')) {
        return;
    }

    try {
        if (typeof chrome !== 'undefined' && chrome.storage) {
            await chrome.storage.local.remove('savedTokens');
            showMessage('Tokens cleared!', 'success');
            updateStatus('Tokens cleared');

            // Clear display
            document.getElementById('ct0Display').textContent = '-';
            document.getElementById('authDisplay').textContent = '-';
            document.getElementById('formattedDisplay').textContent = '-';
            showSection(null);
        } else {
            showMessage('This feature only works as a Chrome extension', 'info');
        }
    } catch (error) {
        showMessage('Clearing failed: ' + error.message, 'error');
        console.error('Clear error:', error);
    }
});

// Check X.com session status
async function checkXSession() {
    try {
        // Find X.com tabs
        const tabs = await chrome.tabs.query({ url: ['https://*.x.com/*', 'https://*.twitter.com/*'] });

        if (tabs.length === 0) {
            updateStatus('❌ Not connected to X.com - Please open X.com');
            return false;
        }

        // Check tokens on the first X.com tab
        const xTab = tabs[0];

        try {
            const cookies = await chrome.cookies.getAll({ domain: '.x.com' });

            let ct0 = null;
            let auth = null;
            let username = null;

            cookies.forEach(cookie => {
                if (cookie.name === 'ct0') ct0 = cookie.value;
                if (cookie.name === 'auth_token') auth = cookie.value;
                if (cookie.name === 'twid' && cookie.value) {
                    const match = cookie.value.match(/u%3D(\d+)/);
                    if (match) {
                        username = 'User_' + match[1].substring(0, 4);
                    }
                }
            });

            if (!ct0 || !auth) {
                const twitterCookies = await chrome.cookies.getAll({ domain: '.twitter.com' });
                twitterCookies.forEach(cookie => {
                    if (cookie.name === 'ct0' && !ct0) ct0 = cookie.value;
                    if (cookie.name === 'auth_token' && !auth) auth = cookie.value;
                });
            }

            if (ct0 && auth) {
                try {
                    const results = await chrome.scripting.executeScript({
                        target: { tabId: xTab.id },
                        func: () => {
                            let username = null;

                            const profileLink = document.querySelector('[data-testid="AppTabBar_Profile_Link"]');
                            if (profileLink && profileLink.href) {
                                const match = profileLink.href.match(/\/([\w]+)$/);
                                if (match) username = match[1];
                            }

                            if (!username) {
                                const avatarButton = document.querySelector('[data-testid="SideNav_AccountSwitcher_Button"]');
                                if (avatarButton) {
                                    const textContent = avatarButton.textContent;
                                    const match = textContent.match(/@([\w]+)/);
                                    if (match) username = match[1];
                                }
                            }

                            if (!username) {
                                const metaEl = document.querySelector('meta[name="twitter:creator"]');
                                if (metaEl && metaEl.content) {
                                    username = metaEl.content.replace('@', '');
                                }
                            }

                            return username;
                        }
                    });

                    if (results[0] && results[0].result) {
                        username = results[0].result;
                    }
                } catch (e) {
                    console.log('Username could not be retrieved:', e);
                }

                if (username) {
                    updateStatus(`✅ Logged in to X.com (@${username})`);
                } else {
                    updateStatus('✅ Logged in to X.com');
                }

                await chrome.storage.local.set({
                    savedTokens: {
                        ct0: ct0,
                        auth: auth,
                        username: username || 'user'
                    }
                });
                return true;
            } else {
                updateStatus('⚠️ You need to log in to X.com');
                return false;
            }
        } catch (error) {
            console.error('Cookie check error:', error);
            updateStatus('❌ Cookies could not be read - Check permissions');
            return false;
        }
    } catch (error) {
        console.error('Session check error:', error);

        const data = await chrome.storage.local.get('savedTokens');
        if (data.savedTokens) {
            updateStatus('💾 Saved tokens available');
        } else {
            updateStatus('❌ Could not connect to X.com');
        }
        return false;
    }
}

// Run checks on page load
document.addEventListener('DOMContentLoaded', async () => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
        await checkXSession();

        setInterval(async () => {
            await checkXSession();
        }, 3000);
    }
});
