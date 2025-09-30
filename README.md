# X Token Login

A Chrome extension for seamless Twitter/X authentication using tokens. Switch between multiple accounts instantly without passwords.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Chrome Web Store](https://img.shields.io/badge/chrome-extension-orange)

## Overview

X Token Login simplifies Twitter/X account management by allowing you to save and reuse authentication tokens. Perfect for social media managers, developers, and users with multiple accounts.

## Features

- **Token Extraction** - Extract authentication tokens from your current Twitter/X session
- **Quick Login** - Login to any account instantly using saved tokens
- **Account Switching** - Switch between multiple accounts without logging out
- **Secure Storage** - All tokens stored locally on your device
- **Manual Entry** - Support for manual token input in ct0:auth format
- **Export/Import** - Backup and restore your tokens
- **Cross-Platform** - Works with both X.com and Twitter.com

## Installation

### From Source
1. Clone this repository
2. Open Chrome and navigate to chrome://extensions/
3. Enable Developer Mode (top right corner)
4. Click Load unpacked
5. Select the x-token-login folder

### From Chrome Web Store
Coming soon

## Usage

### Extract Tokens
1. Login to Twitter/X normally
2. Click the extension icon
3. Click "Get Current Tokens"
4. Your tokens are now saved

### Login with Tokens
1. Click the extension icon
2. Your saved tokens will be displayed
3. Click "Login with These Tokens"
4. The page will refresh and you'll be logged in

### Manual Token Entry
1. Click "Manual Token Entry"
2. Enter your tokens (CT0 and Auth Token separately or paste as ct0:auth format)
3. Click "Login"

## Security

- No External Servers - All data stored locally
- No Tracking - No analytics or data collection
- No Password Storage - Only tokens are saved
- User Control - Delete tokens anytime

## Permissions

The extension requires these permissions:

- cookies: Read and write authentication tokens
- storage: Save tokens locally
- tabs: Interact with Twitter/X tabs
- scripting: Detect login status
- clipboardWrite: Copy tokens to clipboard

## File Structure

- manifest.json: Extension configuration
- popup.html: Extension UI
- popup.js: Core functionality

## Troubleshooting

### Tokens not extracting?
- Ensure you're logged into Twitter/X
- Refresh the page and try again
- Check if cookies are enabled

### Login not working?
- Clear cookies for x.com/twitter.com
- Try manual token entry
- Ensure tokens are valid

### Extension not appearing?
- Check if Developer Mode is enabled
- Reload the extension
- Restart Chrome

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Privacy Policy

This extension does not collect or transmit any personal data. All information is stored locally on your device.

## Disclaimer

This extension is not affiliated with Twitter/X Corp. Use at your own risk. The developers are not responsible for any account-related issues.

## Support

- Issues: GitHub Issues
- Email: mustafanarcontact@gmail.com

## License

MIT License

## Changelog

### Version 1.0.0 (January 2025)
- Initial release
- Token extraction and login
- Account switching
- Local storage implementation

---

Made with love for the Twitter/X community
