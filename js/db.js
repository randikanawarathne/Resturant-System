/**
 * AMAYA RESTAURANT - Database Layer (IndexedDB)
 * Handles all data storage and retrieval operations
 */

const DB_NAME = 'AmayaRestaurantDB';
const DB_VERSION = 1;

// Store names
const STORES = {
    INVENTORY: 'inventory',
    EMPLOYEES: 'employees',
    RECIPES: 'recipes',
    SALES: 'sales',
    TRANSACTIONS: 'transactions',
    INVOICES: 'invoices',
    SETTINGS: 'settings'
};

class Database {
    constructor() {
        this.db = null;
    }

    // Initialize the database
    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                // Inventory store
                if (!db.objectStoreNames.contains(STORES.INVENTORY)) {
                    const inventoryStore = db.createObjectStore(STORES.INVENTORY, { keyPath: 'id', autoIncrement: true });
                    inventoryStore.createIndex('name', 'name', { unique: false });
                    inventoryStore.createIndex('category', 'category', { unique: false });
                }

                // Employees store
                if (!db.objectStoreNames.contains(STORES.EMPLOYEES)) {
                    const employeeStore = db.createObjectStore(STORES.EMPLOYEES, { keyPath: 'id', autoIncrement: true });
                    employeeStore.createIndex('name', 'name', { unique: false });
                    employeeStore.createIndex('position', 'position', { unique: false });
                }

                // Recipes store (also serves as menu items)
                if (!db.objectStoreNames.contains(STORES.RECIPES)) {
                    const recipeStore = db.createObjectStore(STORES.RECIPES, { keyPath: 'id', autoIncrement: true });
                    recipeStore.createIndex('name', 'name', { unique: false });
                    recipeStore.createIndex('category', 'category', { unique: false });
                }

                // Sales store
                if (!db.objectStoreNames.contains(STORES.SALES)) {
                    const salesStore = db.createObjectStore(STORES.SALES, { keyPath: 'id', autoIncrement: true });
                    salesStore.createIndex('date', 'date', { unique: false });
                    salesStore.createIndex('orderNumber', 'orderNumber', { unique: true });
                }

                // Transactions store (for cash management)
                if (!db.objectStoreNames.contains(STORES.TRANSACTIONS)) {
                    const transactionStore = db.createObjectStore(STORES.TRANSACTIONS, { keyPath: 'id', autoIncrement: true });
                    transactionStore.createIndex('date', 'date', { unique: false });
                    transactionStore.createIndex('type', 'type', { unique: false });
                }

                // Invoices store
                if (!db.objectStoreNames.contains(STORES.INVOICES)) {
                    const invoiceStore = db.createObjectStore(STORES.INVOICES, { keyPath: 'id', autoIncrement: true });
                    invoiceStore.createIndex('invoiceNumber', 'invoiceNumber', { unique: true });
                    invoiceStore.createIndex('date', 'date', { unique: false });
                }

                // Settings store
                if (!db.objectStoreNames.contains(STORES.SETTINGS)) {
                    db.createObjectStore(STORES.SETTINGS, { keyPath: 'key' });
                }
            };
        });
    }

    // Generic add method
    async add(storeName, data) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            data.createdAt = new Date().toISOString();
            data.updatedAt = new Date().toISOString();
            const request = store.add(data);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // Generic get method
    async get(storeName, id) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.get(id);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // Generic get all method
    async getAll(storeName) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.getAll();

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // Generic update method
    async update(storeName, data) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            data.updatedAt = new Date().toISOString();
            const request = store.put(data);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // Generic delete method
    async delete(storeName, id) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.delete(id);

            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    // Get by index
    async getByIndex(storeName, indexName, value) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const index = store.index(indexName);
            const request = index.getAll(value);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // INVENTORY METHODS
    async addInventoryItem(item) {
        return this.add(STORES.INVENTORY, item);
    }

    async getInventoryItems() {
        return this.getAll(STORES.INVENTORY);
    }

    async updateInventoryItem(item) {
        return this.update(STORES.INVENTORY, item);
    }

    async deleteInventoryItem(id) {
        return this.delete(STORES.INVENTORY, id);
    }

    async getLowStockItems() {
        const items = await this.getAll(STORES.INVENTORY);
        return items.filter(item => item.quantity <= item.minStock);
    }

    // EMPLOYEE METHODS
    async addEmployee(employee) {
        return this.add(STORES.EMPLOYEES, employee);
    }

    async getEmployees() {
        return this.getAll(STORES.EMPLOYEES);
    }

    async updateEmployee(employee) {
        return this.update(STORES.EMPLOYEES, employee);
    }

    async deleteEmployee(id) {
        return this.delete(STORES.EMPLOYEES, id);
    }

    // RECIPE/MENU METHODS
    async addRecipe(recipe) {
        return this.add(STORES.RECIPES, recipe);
    }

    async getRecipes() {
        return this.getAll(STORES.RECIPES);
    }

    async getRecipesByCategory(category) {
        return this.getByIndex(STORES.RECIPES, 'category', category);
    }

    async updateRecipe(recipe) {
        return this.update(STORES.RECIPES, recipe);
    }

    async deleteRecipe(id) {
        return this.delete(STORES.RECIPES, id);
    }

    // SALES METHODS
    async addSale(sale) {
        return this.add(STORES.SALES, sale);
    }

    async getSales() {
        return this.getAll(STORES.SALES);
    }

    async getSalesByDate(date) {
        const sales = await this.getAll(STORES.SALES);
        return sales.filter(sale => sale.date.startsWith(date));
    }

    async getTodaySales() {
        const today = new Date().toISOString().split('T')[0];
        return this.getSalesByDate(today);
    }

    async getSalesByDateRange(startDate, endDate) {
        const sales = await this.getAll(STORES.SALES);
        return sales.filter(sale => {
            const saleDate = new Date(sale.date);
            return saleDate >= new Date(startDate) && saleDate <= new Date(endDate);
        });
    }

    // TRANSACTION METHODS
    async addTransaction(transaction) {
        return this.add(STORES.TRANSACTIONS, transaction);
    }

    async getTransactions() {
        const transactions = await this.getAll(STORES.TRANSACTIONS);
        return transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    async getTodayTransactions() {
        const today = new Date().toISOString().split('T')[0];
        const transactions = await this.getAll(STORES.TRANSACTIONS);
        return transactions.filter(t => t.date.startsWith(today));
    }

    async getCurrentBalance() {
        const transactions = await this.getAll(STORES.TRANSACTIONS);
        let balance = 0;
        transactions.forEach(t => {
            if (t.type === 'income' || t.type === 'sale') {
                balance += parseFloat(t.amount);
            } else {
                balance -= parseFloat(t.amount);
            }
        });
        return balance;
    }

    // INVOICE METHODS
    async addInvoice(invoice) {
        return this.add(STORES.INVOICES, invoice);
    }

    async getInvoices() {
        const invoices = await this.getAll(STORES.INVOICES);
        return invoices.sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    async getInvoiceByNumber(number) {
        const invoices = await this.getByIndex(STORES.INVOICES, 'invoiceNumber', number);
        return invoices[0];
    }

    // SETTINGS METHODS
    async getSetting(key) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([STORES.SETTINGS], 'readonly');
            const store = transaction.objectStore(STORES.SETTINGS);
            const request = store.get(key);

            request.onsuccess = () => resolve(request.result?.value);
            request.onerror = () => reject(request.error);
        });
    }

    async setSetting(key, value) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([STORES.SETTINGS], 'readwrite');
            const store = transaction.objectStore(STORES.SETTINGS);
            const request = store.put({ key, value });

            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    // Generate order number
    async generateOrderNumber() {
        const date = new Date();
        const prefix = 'ORD-' + date.getFullYear() + String(date.getMonth() + 1).padStart(2, '0');
        const sales = await this.getAll(STORES.SALES);
        const count = sales.length + 1;
        return prefix + '-' + String(count).padStart(4, '0');
    }

    // Generate invoice number
    async generateInvoiceNumber() {
        const date = new Date();
        const prefix = 'INV-' + date.getFullYear() + String(date.getMonth() + 1).padStart(2, '0');
        const invoices = await this.getAll(STORES.INVOICES);
        const count = invoices.length + 1;
        return prefix + '-' + String(count).padStart(4, '0');
    }
}

// Create global database instance
const db = new Database();
