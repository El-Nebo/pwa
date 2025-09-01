# Teacher Grading System PWA

A simple Progressive Web App (PWA) for teachers to manage student grades. This app works offline and can be installed on any device.

## Features

- ✅ **Student Management**: Add, delete, and search students
- ✅ **Grade Tracking**: Add grades for assignments and tests
- ✅ **Statistics**: View class averages and grade distributions
- ✅ **Offline Support**: Works without internet connection
- ✅ **Installable**: Can be installed as a native app
- ✅ **Responsive Design**: Works on desktop and mobile devices
- ✅ **Data Persistence**: All data is stored locally in the browser

## Getting Started

### Option 1: Simple HTTP Server (Recommended)

1. Open Terminal/Command Prompt
2. Navigate to the project directory:
   ```bash
   cd /Users/mghareeb/Desktop/Halaqat
   ```

3. Start a local server using one of these methods:

   **Python 3:**
   ```bash
   python3 -m http.server 8000
   ```

   **Python 2:**
   ```bash
   python -m SimpleHTTPServer 8000
   ```

   **Node.js (if you have it installed):**
   ```bash
   npx http-server -p 8000
   ```

   **PHP:**
   ```bash
   php -S localhost:8000
   ```

4. Open your browser and go to: `http://localhost:8000`

### Option 2: Live Server (VS Code)

1. Install the "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

## How to Use

### Adding Students
1. Fill in the student name and ID in the "Add New Student" section
2. Click "Add Student"

### Adding Grades
1. Find the student in the list
2. Click "Add Grade" button
3. Enter assignment name and grade (0-100)
4. Optionally add notes
5. Click "Save Grade"

### Viewing Statistics
- The statistics section shows total students, average grade, highest and lowest grades
- Updates automatically as you add more data

### Search and Sort
- Use the search box to find specific students
- Use the sort dropdown to organize students by name, ID, or grade

## PWA Installation

### Desktop (Chrome/Edge)
1. Look for the install button in the address bar
2. Or click the "Install App" button in the header
3. Follow the prompts to install

### Mobile (iOS Safari)
1. Tap the share button
2. Select "Add to Home Screen"
3. Confirm the installation

### Mobile (Android Chrome)
1. Tap the menu button (three dots)
2. Select "Add to Home screen"
3. Confirm the installation

## Offline Usage

The app works completely offline once installed:
- All student and grade data is stored locally
- The app can be used without internet connection
- Data persists between sessions

## Data Management

### Export Data
Currently, data is stored locally in your browser. To backup your data:
1. Open browser developer tools (F12)
2. Go to Application/Storage tab
3. Find Local Storage for your domain
4. Copy the data manually

### Import Data
Data can be restored by pasting it back into Local Storage.

*Note: Future versions will include built-in export/import functionality.*

## Browser Compatibility

- ✅ Chrome 67+
- ✅ Firefox 63+
- ✅ Safari 11.1+
- ✅ Edge 79+
- ✅ Mobile browsers (iOS Safari, Android Chrome)

## File Structure

```
Halaqat/
├── index.html          # Main HTML file
├── styles.css          # CSS styles
├── app.js             # JavaScript functionality
├── manifest.json      # PWA manifest
├── sw.js             # Service worker
├── icons/            # PWA icons
│   ├── icon-32x32.png
│   ├── icon-72x72.png
│   ├── icon-96x96.png
│   ├── icon-128x128.png
│   ├── icon-144x144.png
│   ├── icon-152x152.png
│   ├── icon-192x192.png
│   ├── icon-384x384.png
│   └── icon-512x512.png
└── README.md          # This file
```

## Troubleshooting

### PWA Not Installing
- Make sure you're serving the app over HTTPS or localhost
- Check that all required files are accessible
- Try clearing browser cache and reloading

### Data Not Persisting
- Ensure Local Storage is enabled in your browser
- Check if you're in incognito/private mode
- Verify the app is served from the same origin

### Offline Mode Not Working
- Make sure the service worker is registered
- Check browser developer tools for service worker errors
- Try refreshing the page after initial load

## Future Enhancements

- Export/Import functionality
- Grade categories and weighting
- Student photo support
- Print reports
- Cloud sync option
- Multiple class management

## Support

If you encounter any issues:
1. Check the browser console for errors
2. Ensure you're using a supported browser
3. Try clearing cache and reloading
4. Make sure you're serving the app from a web server (not file://)

---

**Enjoy using your Teacher Grading System PWA!** 📚✨
