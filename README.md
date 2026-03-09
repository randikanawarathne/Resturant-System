# AMAYA RESTAURANT - Management System

A comprehensive, client-side restaurant management system built with HTML, CSS, and JavaScript. Features include Sales/POS, Inventory Management, Employee Management, Cash Management, Food Recipes, and Invoice Generation.

## Features

- **Dashboard** - Real-time statistics and overview
- **Sales Management (POS)** - Create orders, process payments, manage sales
- **Inventory Management** - Track stock levels, low stock alerts
- **Employee Management** - Staff records and information
- **Cash Management** - Track expenses, cash register operations
- **Food Recipes** - Menu items with ingredients and instructions
- **Invoice Generation** - Create and download professional invoices

## Technology Stack

- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Database:** IndexedDB (client-side storage)
- **Styling:** Custom CSS with responsive design
- **Deployment:** GitHub Pages

## File Structure

```
├── index.html          # Main HTML file
├── css/
│   └── styles.css      # All styles
├── js/
│   ├── db.js           # IndexedDB database layer
│   ├── app.js          # Main application controller
│   ├── dashboard.js    # Dashboard module
│   ├── sales.js        # Sales/POS module
│   ├── inventory.js    # Inventory management module
│   ├── employees.js    # Employee management module
│   ├── cash.js         # Cash management module
│   ├── recipes.js      # Food recipes module
│   └── invoice.js      # Invoice management module
└── README.md           # This file
```

## Deployment to GitHub Pages

### Step 1: Create GitHub Repository

1. Go to [GitHub](https://github.com) and sign in
2. Click "New Repository"
3. Name it `amaya-restaurant` (or any name you prefer)
4. Make it public
5. Click "Create repository"

### Step 2: Upload Files

#### Option A: Using Git Command Line

```bash
# Initialize git repository
git init

# Add all files
git add .

# Commit files
git commit -m "Initial commit - AMAYA RESTAURANT System"

# Add remote repository (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/amaya-restaurant.git

# Push to GitHub
git push -u origin main
```

#### Option B: Direct Upload

1. On your repository page, click "uploading an existing file"
2. Drag and drop all project files
3. Click "Commit changes"

### Step 3: Enable GitHub Pages

1. Go to your repository on GitHub
2. Click "Settings" tab
3. Scroll down to "Pages" section (left sidebar)
4. Under "Source", select "Deploy from a branch"
5. Select "main" branch and "/ (root)" folder
6. Click "Save"

### Step 4: Access Your Site

- Wait 2-5 minutes for deployment
- Your site will be available at: `https://YOUR_USERNAME.github.io/amaya-restaurant/`
- The link will be shown in the GitHub Pages settings

## Usage

1. Open the deployed URL in any modern web browser
2. The system works entirely in your browser - no server required!
3. Data is stored locally in your browser using IndexedDB
4. Use the sidebar to navigate between modules

### Initial Setup

- The system comes with sample menu items pre-loaded
- You can add your own recipes, employees, and inventory items
- The cash register needs to be opened before processing sales

## Browser Compatibility

- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

**Note:** As this uses IndexedDB, data is stored locally in each browser. Data does not sync between devices or browsers.

## Data Backup

To backup your data:
1. Use browser developer tools
2. Go to Application/Storage > IndexedDB
3. Export the database or use browser sync features

## Customization

### Change Restaurant Name
Edit `index.html` and update:
- Line in sidebar brand section
- Title tag
- Invoice headers (in `js/invoice.js`)

### Modify Tax Rate
Edit `js/sales.js` and change the tax percentage (default is 13%):
```javascript
const tax = subtotal * 0.13; // Change 0.13 to your rate
```

### Change Currency
Search and replace "Rs." with your currency symbol in:
- `js/dashboard.js`
- `js/sales.js`
- `js/cash.js`
- `js/invoice.js`

## Security Notes

- This is a client-side only application
- Data is stored in the user's browser
- No authentication is implemented - suitable for single-user or trusted environments
- For production use with sensitive data, consider adding authentication

## Support

For issues or questions:
1. Check browser console for errors
2. Clear browser cache and reload
3. Try a different browser

## License

This project is open source. Feel free to modify and use as needed for your restaurant.

---

**AMAYA RESTAURANT Management System** - Built for restaurants that need a simple, effective management solution without complex server setups.
