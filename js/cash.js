/**
 * AMAYA RESTAURANT - Cash Management Module
 * Handles cash register, expenses, and financial tracking
 */

const cash = {
    transactions: [],
    isRegisterOpen: false,

    async load() {
        this.transactions = await db.getTransactions();
        this.updateCashStats();
        this.renderTransactions();
        this.setupEventListeners();
        await this.checkRegisterStatus();
    },

    setupEventListeners() {
        // Add expense button
        document.getElementById('addExpenseBtn')?.addEventListener('click', () => {
            document.getElementById('expenseModal').classList.add('active');
        });

        // Cash register button
        document.getElementById('cashRegisterBtn')?.addEventListener('click', () => {
            this.toggleRegister();
        });

        // Expense form
        document.getElementById('expenseForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addExpense();
        });
    },

    async checkRegisterStatus() {
        this.isRegisterOpen = await db.getSetting('registerOpen') || false;
        const btn = document.getElementById('cashRegisterBtn');
        if (btn) {
            btn.textContent = this.isRegisterOpen ? 'Close Register' : 'Open Register';
            btn.classList.toggle('btn-secondary', this.isRegisterOpen);
            btn.classList.toggle('btn-success', !this.isRegisterOpen);
        }
    },

    async toggleRegister() {
        if (!this.isRegisterOpen) {
            // Opening register
            const amount = prompt('Enter opening cash amount (Rs.):');
            if (!amount || isNaN(amount)) return;

            await db.addTransaction({
                date: new Date().toISOString(),
                type: 'income',
                category: 'register_open',
                description: 'Cash Register Opening Balance',
                amount: parseFloat(amount)
            });

            await db.setSetting('registerOpen', true);
            await db.setSetting('openingBalance', parseFloat(amount));
            app.showToast('Register opened successfully', 'success');
        } else {
            // Closing register
            const currentBalance = await db.getCurrentBalance();
            const confirmClose = confirm(`Current balance: Rs. ${currentBalance.toFixed(2)}\n\nClose register?`);
            if (!confirmClose) return;

            await db.addTransaction({
                date: new Date().toISOString(),
                type: 'expense',
                category: 'register_close',
                description: 'Cash Register Closing',
                amount: currentBalance
            });

            await db.setSetting('registerOpen', false);
            app.showToast('Register closed successfully', 'success');
        }

        await this.checkRegisterStatus();
        await this.load();
    },

    async updateCashStats() {
        const balance = await db.getCurrentBalance();
        document.getElementById('cashInHand').textContent = this.formatCurrency(balance);

        const today = new Date().toISOString().split('T')[0];
        const todayTransactions = this.transactions.filter(t => t.date.startsWith(today));
        
        const todayExpenses = todayTransactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + parseFloat(t.amount), 0);
        document.getElementById('todayExpenses').textContent = this.formatCurrency(todayExpenses);

        // Calculate net profit (simplified)
        const todaySales = todayTransactions
            .filter(t => t.type === 'sale' || t.type === 'income')
            .reduce((sum, t) => sum + parseFloat(t.amount), 0);
        const netProfit = todaySales - todayExpenses;
        document.getElementById('netProfit').textContent = this.formatCurrency(netProfit);
    },

    renderTransactions() {
        const tbody = document.getElementById('transactionsTableBody');
        if (!tbody) return;

        if (this.transactions.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No transactions found</td></tr>';
            return;
        }

        let runningBalance = 0;
        const reversed = [...this.transactions].reverse();

        tbody.innerHTML = reversed.map(t => {
            const isIncome = t.type === 'income' || t.type === 'sale';
            if (isIncome) {
                runningBalance += parseFloat(t.amount);
            } else {
                runningBalance -= parseFloat(t.amount);
            }

            return `
                <tr>
                    <td>${new Date(t.date).toLocaleString()}</td>
                    <td><span class="status-badge ${isIncome ? 'status-in-stock' : 'status-out'}">${t.type}</span></td>
                    <td>${t.description}</td>
                    <td>${isIncome ? '+' : '-'}${this.formatCurrency(t.amount)}</td>
                    <td>${this.formatCurrency(runningBalance)}</td>
                </tr>
            `;
        }).reverse().join('');
    },

    async addExpense() {
        const expense = {
            date: new Date().toISOString(),
            type: 'expense',
            category: document.getElementById('expenseCategory').value,
            description: document.getElementById('expenseDesc').value,
            amount: parseFloat(document.getElementById('expenseAmount').value)
        };

        try {
            await db.addTransaction(expense);
            app.showToast('Expense added successfully', 'success');
            document.getElementById('expenseModal').classList.remove('active');
            document.getElementById('expenseForm').reset();
            await this.load();
        } catch (error) {
            app.showToast('Error adding expense', 'error');
            console.error(error);
        }
    },

    formatCurrency(amount) {
        return 'Rs. ' + parseFloat(amount).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
};
