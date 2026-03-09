/**
 * AMAYA RESTAURANT - Sales Management Module
 * Handles POS, orders, and sales tracking
 */

const sales = {
    currentOrder: [],
    recipes: [],

    async load() {
        this.recipes = await db.getRecipes();
        this.renderMenu();
        this.loadRecentSales();
        this.setupEventListeners();
        this.currentOrder = [];
        this.updateOrderDisplay();
    },

    setupEventListeners() {
        // New sale button
        document.getElementById('newSaleBtn')?.addEventListener('click', () => {
            this.currentOrder = [];
            this.updateOrderDisplay();
        });

        // Clear order
        document.getElementById('clearOrder')?.addEventListener('click', () => {
            this.currentOrder = [];
            this.updateOrderDisplay();
        });

        // Checkout
        document.getElementById('checkoutBtn')?.addEventListener('click', () => {
            if (this.currentOrder.length === 0) {
                app.showToast('Please add items to order', 'warning');
                return;
            }
            this.openCheckout();
        });

        // Menu filters
        document.getElementById('menuSearch')?.addEventListener('input', (e) => {
            this.filterMenu(e.target.value, document.getElementById('categoryFilter')?.value);
        });

        document.getElementById('categoryFilter')?.addEventListener('change', (e) => {
            this.filterMenu(document.getElementById('menuSearch')?.value, e.target.value);
        });

        // Checkout form
        document.getElementById('checkoutForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.processCheckout();
        });

        // Payment method change
        document.getElementById('paymentMethod')?.addEventListener('change', (e) => {
            const cashGroup = document.getElementById('cashReceivedGroup');
            const changeGroup = document.getElementById('changeGroup');
            if (e.target.value === 'cash') {
                cashGroup.style.display = 'block';
            } else {
                cashGroup.style.display = 'none';
                changeGroup.style.display = 'none';
            }
        });

        // Calculate change
        document.getElementById('cashReceived')?.addEventListener('input', (e) => {
            const total = this.calculateTotal().total;
            const received = parseFloat(e.target.value) || 0;
            const change = received - total;
            document.getElementById('changeAmount').value = change >= 0 ? 'Rs. ' + change.toFixed(2) : 'Insufficient';
            document.getElementById('changeGroup').style.display = change >= 0 ? 'block' : 'none';
        });
    },

    renderMenu() {
        const grid = document.getElementById('menuGrid');
        if (!grid) return;

        grid.innerHTML = this.recipes.map(recipe => `
            <div class="menu-item" data-id="${recipe.id}" onclick="sales.addToOrder(${recipe.id})">
                <div class="item-name">${recipe.name}</div>
                <div class="item-price">Rs. ${parseFloat(recipe.price).toFixed(2)}</div>
            </div>
        `).join('');
    },

    filterMenu(searchTerm, category) {
        const items = document.querySelectorAll('.menu-item');
        items.forEach(item => {
            const id = parseInt(item.dataset.id);
            const recipe = this.recipes.find(r => r.id === id);
            if (!recipe) return;

            const matchesSearch = !searchTerm || recipe.name.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesCategory = !category || recipe.category === category;

            item.style.display = matchesSearch && matchesCategory ? 'block' : 'none';
        });
    },

    addToOrder(recipeId) {
        const recipe = this.recipes.find(r => r.id === recipeId);
        if (!recipe) return;

        const existingItem = this.currentOrder.find(item => item.id === recipeId);
        if (existingItem) {
            existingItem.quantity++;
        } else {
            this.currentOrder.push({
                id: recipe.id,
                name: recipe.name,
                price: parseFloat(recipe.price),
                quantity: 1
            });
        }

        this.updateOrderDisplay();
        app.showToast(`${recipe.name} added to order`, 'success');
    },

    removeFromOrder(recipeId) {
        this.currentOrder = this.currentOrder.filter(item => item.id !== recipeId);
        this.updateOrderDisplay();
    },

    updateQuantity(recipeId, change) {
        const item = this.currentOrder.find(i => i.id === recipeId);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                this.removeFromOrder(recipeId);
            } else {
                this.updateOrderDisplay();
            }
        }
    },

    updateOrderDisplay() {
        const container = document.getElementById('orderItems');
        if (!container) return;

        if (this.currentOrder.length === 0) {
            container.innerHTML = '<p style="color: #95a5a6; text-align: center;">No items added</p>';
        } else {
            container.innerHTML = this.currentOrder.map(item => `
                <div class="order-item">
                    <div class="order-item-info">
                        <h4>${item.name}</h4>
                        <p>Rs. ${item.price.toFixed(2)} x ${item.quantity}</p>
                    </div>
                    <div class="order-item-controls">
                        <button class="qty-btn" onclick="sales.updateQuantity(${item.id}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn" onclick="sales.updateQuantity(${item.id}, 1)">+</button>
                        <span class="remove-item" onclick="sales.removeFromOrder(${item.id})">&times;</span>
                    </div>
                </div>
            `).join('');
        }

        const totals = this.calculateTotal();
        document.getElementById('subtotal').textContent = 'Rs. ' + totals.subtotal.toFixed(2);
        document.getElementById('tax').textContent = 'Rs. ' + totals.tax.toFixed(2);
        document.getElementById('total').textContent = 'Rs. ' + totals.total.toFixed(2);
    },

    calculateTotal() {
        const subtotal = this.currentOrder.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const tax = subtotal * 0.13; // 13% tax
        return {
            subtotal,
            tax,
            total: subtotal + tax
        };
    },

    openCheckout() {
        const totals = this.calculateTotal();
        document.getElementById('checkoutTotal').textContent = 'Rs. ' + totals.total.toFixed(2);
        document.getElementById('checkoutModal').classList.add('active');
        document.getElementById('cashReceived').value = '';
        document.getElementById('changeAmount').value = '';
        document.getElementById('customerName').value = '';
        document.getElementById('paymentMethod').value = 'cash';
        document.getElementById('cashReceivedGroup').style.display = 'block';
        document.getElementById('changeGroup').style.display = 'none';
    },

    async processCheckout() {
        const totals = this.calculateTotal();
        const paymentMethod = document.getElementById('paymentMethod').value;
        const customerName = document.getElementById('customerName').value || 'Walk-in Customer';

        if (paymentMethod === 'cash') {
            const received = parseFloat(document.getElementById('cashReceived').value) || 0;
            if (received < totals.total) {
                app.showToast('Insufficient cash received', 'error');
                return;
            }
        }

        const orderNumber = await db.generateOrderNumber();
        const sale = {
            orderNumber,
            date: new Date().toISOString(),
            items: this.currentOrder,
            subtotal: totals.subtotal,
            tax: totals.tax,
            total: totals.total,
            paymentMethod,
            customerName,
            status: 'completed'
        };

        try {
            const saleId = await db.addSale(sale);
            
            // Add transaction
            await db.addTransaction({
                date: new Date().toISOString(),
                type: 'sale',
                description: `Sale ${orderNumber}`,
                amount: totals.total,
                reference: saleId
            });

            // Generate invoice
            const invoiceNumber = await db.generateInvoiceNumber();
            const invoice = {
                invoiceNumber,
                saleId,
                date: new Date().toISOString(),
                customerName,
                items: this.currentOrder,
                subtotal: totals.subtotal,
                tax: totals.tax,
                total: totals.total,
                paymentMethod,
                status: 'paid'
            };
            await db.addInvoice(invoice);

            app.showToast(`Order ${orderNumber} completed!`, 'success');
            document.getElementById('checkoutModal').classList.remove('active');
            
            // Show invoice preview
            this.showInvoicePreview(invoice);

            this.currentOrder = [];
            this.updateOrderDisplay();
            this.loadRecentSales();
        } catch (error) {
            app.showToast('Error processing order', 'error');
            console.error(error);
        }
    },

    async loadRecentSales() {
        const sales = await db.getSales();
        const recentSales = sales.slice(-10).reverse();
        
        const tbody = document.getElementById('salesTableBody');
        if (!tbody) return;

        tbody.innerHTML = recentSales.map(sale => `
            <tr>
                <td>${sale.orderNumber}</td>
                <td>${new Date(sale.date).toLocaleString()}</td>
                <td>${sale.items.length} items</td>
                <td>Rs. ${parseFloat(sale.total).toFixed(2)}</td>
                <td><span class="status-badge status-in-stock">${sale.status}</span></td>
                <td>
                    <button class="btn btn-sm btn-secondary" onclick="sales.viewSale(${sale.id})">View</button>
                </td>
            </tr>
        `).join('');
    },

    showInvoicePreview(invoice) {
        const preview = document.getElementById('invoicePreview');
        preview.innerHTML = this.generateInvoiceHTML(invoice);
        document.getElementById('invoiceModal').classList.add('active');
        
        // Store current invoice for print/download
        this.currentInvoice = invoice;
    },

    generateInvoiceHTML(invoice) {
        return `
            <div class="invoice-header">
                <h2>AMAYA RESTAURANT</h2>
                <p>Invoice #${invoice.invoiceNumber}</p>
                <p>${new Date(invoice.date).toLocaleString()}</p>
            </div>
            <div class="invoice-details">
                <div>
                    <strong>Customer:</strong><br>
                    ${invoice.customerName}
                </div>
                <div>
                    <strong>Payment Method:</strong><br>
                    ${invoice.paymentMethod.toUpperCase()}
                </div>
            </div>
            <table class="invoice-items">
                <thead>
                    <tr>
                        <th>Item</th>
                        <th>Qty</th>
                        <th>Price</th>
                        <th>Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${invoice.items.map(item => `
                        <tr>
                            <td>${item.name}</td>
                            <td>${item.quantity}</td>
                            <td>Rs. ${item.price.toFixed(2)}</td>
                            <td>Rs. ${(item.price * item.quantity).toFixed(2)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            <div class="invoice-total">
                <p>Subtotal: Rs. ${parseFloat(invoice.subtotal).toFixed(2)}</p>
                <p>Tax (13%): Rs. ${parseFloat(invoice.tax).toFixed(2)}</p>
                <h3>Total: Rs. ${parseFloat(invoice.total).toFixed(2)}</h3>
            </div>
            <div style="text-align: center; margin-top: 30px; color: #7f8c8d;">
                <p>Thank you for dining with us!</p>
                <p>AMAYA RESTAURANT - Quality Food & Service</p>
            </div>
        `;
    },

    async viewSale(saleId) {
        const sale = await db.get('sales', saleId);
        if (sale) {
            // Find associated invoice
            const invoices = await db.getInvoices();
            const invoice = invoices.find(inv => inv.saleId === saleId);
            if (invoice) {
                this.showInvoicePreview(invoice);
            }
        }
    }
};

// Setup print and download buttons
document.getElementById('printInvoice')?.addEventListener('click', () => {
    window.print();
});

document.getElementById('downloadInvoice')?.addEventListener('click', () => {
    const invoice = sales.currentInvoice;
    if (!invoice) return;
    
    const html = document.getElementById('invoicePreview').innerHTML;
    const blob = new Blob([`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Invoice ${invoice.invoiceNumber}</title>
            <style>
                body { font-family: Arial; padding: 40px; }
                .invoice-header { text-align: center; margin-bottom: 30px; }
                .invoice-header h2 { color: #e74c3c; }
                .invoice-details { display: flex; justify-content: space-between; margin-bottom: 30px; }
                .invoice-items { width: 100%; border-collapse: collapse; }
                .invoice-items th, .invoice-items td { padding: 12px; border-bottom: 1px solid #ddd; }
                .invoice-items th { background: #f8f9fa; }
                .invoice-total { text-align: right; margin-top: 20px; color: #e74c3c; font-weight: bold; }
            </style>
        </head>
        <body>${html}</body>
        </html>
    `], { type: 'text/html' });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Invoice-${invoice.invoiceNumber}.html`;
    a.click();
    URL.revokeObjectURL(url);
});
