/**
 * AMAYA RESTAURANT - Dashboard Module
 * Handles dashboard statistics and charts
 */

const dashboard = {
    async load() {
        await this.updateStats();
        await this.loadLowStockAlert();
        this.renderChart();
    },

    async updateStats() {
        // Today's sales
        const todaySales = await db.getTodaySales();
        const totalSales = todaySales.reduce((sum, sale) => sum + parseFloat(sale.total), 0);
        document.getElementById('todaySales').textContent = this.formatCurrency(totalSales);
        
        // Total orders
        document.getElementById('totalOrders').textContent = todaySales.length;
        
        // Inventory count
        const inventory = await db.getInventoryItems();
        document.getElementById('inventoryCount').textContent = inventory.length;
        
        // Active employees
        const employees = await db.getEmployees();
        const activeEmployees = employees.filter(emp => emp.status === 'active').length;
        document.getElementById('activeEmployees').textContent = activeEmployees;
    },

    async loadLowStockAlert() {
        const lowStockItems = await db.getLowStockItems();
        const container = document.getElementById('lowStockList');
        
        if (lowStockItems.length === 0) {
            container.innerHTML = '<p style="color: #27ae60;">All items are well stocked!</p>';
            return;
        }
        
        container.innerHTML = lowStockItems.map(item => `
            <div class="alert-item" style="
                padding: 10px;
                margin-bottom: 10px;
                background: #fff3cd;
                border-left: 4px solid #f1c40f;
                border-radius: 4px;
            ">
                <strong>${item.name}</strong> - ${item.quantity} ${item.unit} remaining
                <br><small>Min required: ${item.minStock} ${item.unit}</small>
            </div>
        `).join('');
    },

    renderChart() {
        const canvas = document.getElementById('salesChart');
        if (!canvas) return;
        
        // Simple bar chart using canvas
        const ctx = canvas.getContext('2d');
        const width = canvas.width = canvas.offsetWidth;
        const height = canvas.height = 300;
        
        // Get last 7 days
        const days = [];
        const data = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            days.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
            // Note: This would need real data - using mock data for now
            data.push(Math.floor(Math.random() * 5000) + 2000);
        }
        
        const max = Math.max(...data);
        const barWidth = (width - 40) / data.length - 10;
        const scale = (height - 60) / max;
        
        ctx.clearRect(0, 0, width, height);
        
        // Draw bars
        data.forEach((value, i) => {
            const barHeight = value * scale;
            const x = 20 + i * (barWidth + 10);
            const y = height - barHeight - 30;
            
            // Bar
            ctx.fillStyle = '#e74c3c';
            ctx.fillRect(x, y, barWidth, barHeight);
            
            // Value on top
            ctx.fillStyle = '#2c3e50';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('Rs. ' + value, x + barWidth/2, y - 5);
            
            // Day label
            ctx.fillText(days[i], x + barWidth/2, height - 10);
        });
    },

    formatCurrency(amount) {
        return 'Rs. ' + parseFloat(amount).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
};
