/**
 * AMAYA RESTAURANT - Invoice Management Module
 * Handles invoice viewing and management
 */

const invoice = {
    invoices: [],
    currentInvoice: null,

    async load() {
        this.invoices = await db.getInvoices();
        this.renderInvoices();
        this.setupEventListeners();
    },

    setupEventListeners() {
        // Print button
        document.getElementById('printInvoice')?.addEventListener('click', () => {
            window.print();
        });

        // Download button
        document.getElementById('downloadInvoice')?.addEventListener('click', () => {
            this.downloadInvoice();
        });
    },

    renderInvoices() {
        const tbody = document.getElementById('invoicesTableBody');
        if (!tbody) return;

        if (this.invoices.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No invoices found</td></tr>';
            return;
        }

        tbody.innerHTML = this.invoices.map(inv => `
            <tr>
                <td>${inv.invoiceNumber}</td>
                <td>${new Date(inv.date).toLocaleDateString()}</td>
                <td>${inv.customerName}</td>
                <td>Rs. ${parseFloat(inv.total).toFixed(2)}</td>
                <td><span class="status-badge ${inv.status === 'paid' ? 'status-in-stock' : 'status-low'}">${inv.status}</span></td>
                <td>
                    <button class="btn btn-sm btn-secondary" onclick="invoice.viewInvoice(${inv.id})">View</button>
                    <button class="btn btn-sm btn-primary" onclick="invoice.downloadInvoiceById(${inv.id})">Download</button>
                </td>
            </tr>
        `).join('');
    },

    async viewInvoice(id) {
        const inv = await db.get(STORES.INVOICES, id);
        if (!inv) return;

        this.currentInvoice = inv;
        const preview = document.getElementById('invoicePreview');
        
        preview.innerHTML = `
            <div class="invoice-header">
                <h2>AMAYA RESTAURANT</h2>
                <p style="color: #7f8c8d;">Quality Food & Excellent Service</p>
                <p>Invoice #${inv.invoiceNumber}</p>
                <p>${new Date(inv.date).toLocaleString()}</p>
            </div>
            <div class="invoice-details" style="margin: 30px 0;">
                <div>
                    <strong>Bill To:</strong><br>
                    ${inv.customerName}<br>
                    ${inv.customerAddress || ''}
                </div>
                <div style="text-align: right;">
                    <strong>Payment Details:</strong><br>
                    Method: ${this.capitalize(inv.paymentMethod)}<br>
                    Status: ${this.capitalize(inv.status)}
                </div>
            </div>
            <table class="invoice-items">
                <thead>
                    <tr>
                        <th>Item</th>
                        <th>Quantity</th>
                        <th>Unit Price</th>
                        <th style="text-align: right;">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    ${inv.items.map(item => `
                        <tr>
                            <td>${item.name}</td>
                            <td>${item.quantity}</td>
                            <td>Rs. ${parseFloat(item.price).toFixed(2)}</td>
                            <td style="text-align: right;">Rs. ${(item.price * item.quantity).toFixed(2)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            <div class="invoice-total" style="text-align: right; margin-top: 30px; padding-top: 20px; border-top: 2px solid #e74c3c;">
                <p>Subtotal: Rs. ${parseFloat(inv.subtotal).toFixed(2)}</p>
                <p>Tax (13%): Rs. ${parseFloat(inv.tax).toFixed(2)}</p>
                <h2 style="color: #e74c3c; margin-top: 10px;">Total: Rs. ${parseFloat(inv.total).toFixed(2)}</h2>
            </div>
            <div style="text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd;">
                <p style="color: #7f8c8d;">Thank you for dining with us!</p>
                <p style="font-size: 0.85rem; color: #95a5a6;">
                    AMAYA RESTAURANT<br>
                    This is a computer generated invoice and does not require signature.
                </p>
            </div>
        `;

        document.getElementById('invoiceModal').classList.add('active');
    },

    async downloadInvoiceById(id) {
        const inv = await db.get(STORES.INVOICES, id);
        if (inv) {
            this.currentInvoice = inv;
            this.downloadInvoice();
        }
    },

    downloadInvoice() {
        const inv = this.currentInvoice;
        if (!inv) return;

        const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invoice ${inv.invoiceNumber} - AMAYA RESTAURANT</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: 'Segoe UI', Arial, sans-serif; 
            padding: 40px; 
            background: white;
            color: #2c3e50;
            line-height: 1.6;
        }
        .invoice-container { max-width: 800px; margin: 0 auto; }
        .invoice-header { 
            text-align: center; 
            margin-bottom: 40px; 
            padding-bottom: 20px;
            border-bottom: 3px solid #e74c3c;
        }
        .invoice-header h1 { 
            color: #e74c3c; 
            font-size: 2.5rem;
            margin-bottom: 5px;
        }
        .invoice-header p { color: #7f8c8d; }
        .invoice-details { 
            display: flex; 
            justify-content: space-between; 
            margin: 30px 0;
            padding: 20px;
            background: #f8f9fa;
            border-radius: 8px;
        }
        .invoice-details strong { color: #2c3e50; }
        .items-table { 
            width: 100%; 
            border-collapse: collapse; 
            margin: 30px 0;
        }
        .items-table th, .items-table td { 
            padding: 15px; 
            text-align: left; 
            border-bottom: 1px solid #e1e8ed;
        }
        .items-table th { 
            background: #2c3e50; 
            color: white;
            font-weight: 600;
        }
        .items-table td { color: #2c3e50; }
        .items-table td:last-child { text-align: right; }
        .summary-section { 
            text-align: right; 
            margin-top: 30px;
            padding-top: 20px;
            border-top: 2px solid #e74c3c;
        }
        .summary-row { margin: 10px 0; }
        .summary-row.total { 
            font-size: 1.5rem; 
            font-weight: 700;
            color: #e74c3c;
            margin-top: 15px;
        }
        .footer { 
            text-align: center; 
            margin-top: 50px;
            padding-top: 20px;
            border-top: 1px solid #e1e8ed;
            color: #7f8c8d;
        }
        @media print {
            body { padding: 20px; }
        }
    </style>
</head>
<body>
    <div class="invoice-container">
        <div class="invoice-header">
            <h1>AMAYA RESTAURANT</h1>
            <p>Quality Food & Excellent Service</p>
            <h2 style="margin-top: 20px;">INVOICE</h2>
            <p style="margin-top: 10px;"><strong>Invoice #:</strong> ${inv.invoiceNumber}</p>
            <p><strong>Date:</strong> ${new Date(inv.date).toLocaleString()}</p>
        </div>
        
        <div class="invoice-details">
            <div>
                <strong>Bill To:</strong><br>
                ${inv.customerName}<br>
                ${inv.customerPhone || ''}<br>
                ${inv.customerAddress || ''}
            </div>
            <div style="text-align: right;">
                <strong>Payment Information:</strong><br>
                Payment Method: ${this.capitalize(inv.paymentMethod)}<br>
                Payment Status: ${this.capitalize(inv.status)}<br>
                ${inv.transactionId ? `Transaction ID: ${inv.transactionId}` : ''}
            </div>
        </div>

        <table class="items-table">
            <thead>
                <tr>
                    <th>#</th>
                    <th>Item Description</th>
                    <th>Qty</th>
                    <th>Unit Price</th>
                    <th>Amount</th>
                </tr>
            </thead>
            <tbody>
                ${inv.items.map((item, index) => `
                    <tr>
                        <td>${index + 1}</td>
                        <td>${item.name}</td>
                        <td>${item.quantity}</td>
                        <td>Rs. ${parseFloat(item.price).toFixed(2)}</td>
                        <td>Rs. ${(item.price * item.quantity).toFixed(2)}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>

        <div class="summary-section">
            <div class="summary-row">
                <span>Subtotal:</span>
                <span style="margin-left: 20px;">Rs. ${parseFloat(inv.subtotal).toFixed(2)}</span>
            </div>
            <div class="summary-row">
                <span>Tax (13%):</span>
                <span style="margin-left: 20px;">Rs. ${parseFloat(inv.tax).toFixed(2)}</span>
            </div>
            <div class="summary-row total">
                <span>Total Amount:</span>
                <span style="margin-left: 20px;">Rs. ${parseFloat(inv.total).toFixed(2)}</span>
            </div>
        </div>

        <div class="footer">
            <p style="font-size: 1.1rem; margin-bottom: 10px;">Thank you for dining with us!</p>
            <p>AMAYA RESTAURANT - We look forward to serving you again</p>
            <p style="font-size: 0.85rem; margin-top: 15px;">
                This is a computer generated invoice and does not require signature.
            </p>
        </div>
    </div>
</body>
</html>`;

        const blob = new Blob([htmlContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Invoice-${inv.invoiceNumber}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        app.showToast('Invoice downloaded successfully', 'success');
    },

    capitalize(str) {
        if (!str) return '';
        return str.charAt(0).toUpperCase() + str.slice(1);
    }
};
