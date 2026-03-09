/**
 * AMAYA RESTAURANT - Main Application Controller
 * Handles navigation and global functionality
 */

const app = {
    currentPage: 'dashboard',
    
    // Initialize application
    async init() {
        await db.init();
        this.setupNavigation();
        this.setupGlobalListeners();
        this.showPage('dashboard');
        this.updateCurrentDate();
        
        // Initialize sample data if empty
        await this.initializeSampleData();
    },

    // Setup navigation
    setupNavigation() {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = e.target.dataset.page;
                this.showPage(page);
            });
        });
    },

    // Show page
    showPage(pageName) {
        // Hide all pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        
        // Show selected page
        const selectedPage = document.getElementById(pageName);
        if (selectedPage) {
            selectedPage.classList.add('active');
        }
        
        // Update nav links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.dataset.page === pageName) {
                link.classList.add('active');
            }
        });
        
        this.currentPage = pageName;
        
        // Refresh page data
        this.refreshPage(pageName);
    },

    // Refresh page data
    refreshPage(pageName) {
        switch(pageName) {
            case 'dashboard':
                if (typeof dashboard !== 'undefined') dashboard.load();
                break;
            case 'sales':
                if (typeof sales !== 'undefined') sales.load();
                break;
            case 'inventory':
                if (typeof inventory !== 'undefined') inventory.load();
                break;
            case 'employees':
                if (typeof employees !== 'undefined') employees.load();
                break;
            case 'cash':
                if (typeof cash !== 'undefined') cash.load();
                break;
            case 'recipes':
                if (typeof recipes !== 'undefined') recipes.load();
                break;
            case 'invoices':
                if (typeof invoice !== 'undefined') invoice.load();
                break;
        }
    },

    // Setup global event listeners
    setupGlobalListeners() {
        // Modal close buttons
        document.querySelectorAll('.modal .close').forEach(close => {
            close.addEventListener('click', () => {
                close.closest('.modal').classList.remove('active');
            });
        });

        // Close modal on outside click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                }
            });
        });
    },

    // Update current date display
    updateCurrentDate() {
        const dateEl = document.getElementById('currentDate');
        if (dateEl) {
            const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
            dateEl.textContent = new Date().toLocaleDateString('en-US', options);
        }
    },

    // Show toast notification
    showToast(message, type = 'info') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = 'toast active';
        
        if (type === 'success') toast.style.background = '#27ae60';
        else if (type === 'error') toast.style.background = '#e74c3c';
        else if (type === 'warning') toast.style.background = '#f1c40f';
        else toast.style.background = '#2c3e50';
        
        setTimeout(() => {
            toast.classList.remove('active');
        }, 3000);
    },

    // Initialize sample data for first use
    async initializeSampleData() {
        const recipes = await db.getRecipes();
        if (recipes.length === 0) {
            // Add sample menu items
            const sampleRecipes = [
                {
                    name: 'Chicken Biryani',
                    category: 'mains',
                    price: 450,
                    description: 'Aromatic basmati rice with tender chicken pieces',
                    ingredients: [
                        { name: 'Basmati Rice', quantity: 0.3, unit: 'kg' },
                        { name: 'Chicken', quantity: 0.25, unit: 'kg' },
                        { name: 'Spices', quantity: 50, unit: 'g' }
                    ],
                    instructions: 'Cook rice separately. Fry chicken with spices. Mix together and steam.'
                },
                {
                    name: 'Vegetable Samosa',
                    category: 'appetizers',
                    price: 120,
                    description: 'Crispy fried pastry with spiced potato filling',
                    ingredients: [
                        { name: 'Potatoes', quantity: 0.1, unit: 'kg' },
                        { name: 'Pastry Sheets', quantity: 2, unit: 'pieces' },
                        { name: 'Spices', quantity: 20, unit: 'g' }
                    ],
                    instructions: 'Prepare filling. Wrap in pastry. Deep fry until golden.'
                },
                {
                    name: 'Mango Lassi',
                    category: 'beverages',
                    price: 180,
                    description: 'Refreshing yogurt drink with mango',
                    ingredients: [
                        { name: 'Yogurt', quantity: 0.2, unit: 'liters' },
                        { name: 'Mango Pulp', quantity: 0.1, unit: 'liters' },
                        { name: 'Sugar', quantity: 30, unit: 'g' }
                    ],
                    instructions: 'Blend all ingredients until smooth. Serve chilled.'
                },
                {
                    name: 'Gulab Jamun',
                    category: 'desserts',
                    price: 150,
                    description: 'Sweet milk dumplings in sugar syrup',
                    ingredients: [
                        { name: 'Milk Powder', quantity: 50, unit: 'g' },
                        { name: 'Sugar', quantity: 100, unit: 'g' },
                        { name: 'Ghee', quantity: 20, unit: 'g' }
                    ],
                    instructions: 'Make dough. Shape into balls. Fry and soak in syrup.'
                }
            ];

            for (const recipe of sampleRecipes) {
                await db.addRecipe(recipe);
            }
        }
    }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
