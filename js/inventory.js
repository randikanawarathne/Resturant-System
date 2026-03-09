/**
 * AMAYA RESTAURANT - Inventory Management Module
 * Handles inventory tracking and stock management
 */

const inventory = {
    items: [],
    editingId: null,

    async load() {
        this.items = await db.getInventoryItems();
        this.renderInventoryTable();
        this.setupEventListeners();
    },

    setupEventListeners() {
        // Add button
        document.getElementById('addInventoryBtn')?.addEventListener('click', () => {
            this.openModal();
        });

        // Form submit
        document.getElementById('inventoryForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveInventoryItem();
        });

        // Search and filter
        document.getElementById('inventorySearch')?.addEventListener('input', () => {
            this.filterInventory();
        });

        document.getElementById('inventoryFilter')?.addEventListener('change', () => {
            this.filterInventory();
        });
    },

    renderInventoryTable() {
        const tbody = document.getElementById('inventoryTableBody');
        if (!tbody) return;

        if (this.items.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No inventory items found</td></tr>';
            return;
        }

        tbody.innerHTML = this.items.map(item => {
            const status = this.getItemStatus(item);
            return `
                <tr>
                    <td>${item.name}</td>
                    <td>${this.capitalize(item.category)}</td>
                    <td>${item.quantity} ${item.unit}</td>
                    <td>${item.unit}</td>
                    <td>Rs. ${parseFloat(item.costPrice || item.cost || 0).toFixed(2)}</td>
                    <td><span class="status-badge ${status.class}">${status.label}</span></td>
                    <td>
                        <button class="btn btn-sm btn-secondary" onclick="inventory.editItem(${item.id})">Edit</button>
                        <button class="btn btn-sm btn-danger" onclick="inventory.deleteItem(${item.id})">Delete</button>
                    </td>
                </tr>
            `;
        }).join('');
    },

    getItemStatus(item) {
        const quantity = parseFloat(item.quantity);
        const minStock = parseFloat(item.minStock);
        
        if (quantity <= 0) {
            return { class: 'status-out', label: 'Out of Stock' };
        } else if (quantity <= minStock) {
            return { class: 'status-low', label: 'Low Stock' };
        } else {
            return { class: 'status-in-stock', label: 'In Stock' };
        }
    },

    filterInventory() {
        const searchTerm = document.getElementById('inventorySearch')?.value.toLowerCase();
        const filter = document.getElementById('inventoryFilter')?.value;

        let filtered = this.items;

        if (searchTerm) {
            filtered = filtered.filter(item => 
                item.name.toLowerCase().includes(searchTerm) ||
                item.category.toLowerCase().includes(searchTerm)
            );
        }

        if (filter) {
            filtered = filtered.filter(item => {
                const status = this.getItemStatus(item);
                if (filter === 'low') return status.class === 'status-low';
                if (filter === 'out') return status.class === 'status-out';
                return true;
            });
        }

        const tbody = document.getElementById('inventoryTableBody');
        if (filtered.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No matching items found</td></tr>';
            return;
        }

        tbody.innerHTML = filtered.map(item => {
            const status = this.getItemStatus(item);
            return `
                <tr>
                    <td>${item.name}</td>
                    <td>${this.capitalize(item.category)}</td>
                    <td>${item.quantity} ${item.unit}</td>
                    <td>${item.unit}</td>
                    <td>Rs. ${parseFloat(item.costPrice || item.cost || 0).toFixed(2)}</td>
                    <td><span class="status-badge ${status.class}">${status.label}</span></td>
                    <td>
                        <button class="btn btn-sm btn-secondary" onclick="inventory.editItem(${item.id})">Edit</button>
                        <button class="btn btn-sm btn-danger" onclick="inventory.deleteItem(${item.id})">Delete</button>
                    </td>
                </tr>
            `;
        }).join('');
    },

    openModal(item = null) {
        const modal = document.getElementById('inventoryModal');
        const title = document.getElementById('inventoryModalTitle');
        const form = document.getElementById('inventoryForm');

        if (item) {
            title.textContent = 'Edit Inventory Item';
            document.getElementById('inventoryId').value = item.id;
            document.getElementById('itemName').value = item.name;
            document.getElementById('itemCategory').value = item.category;
            document.getElementById('itemQuantity').value = item.quantity;
            document.getElementById('itemUnit').value = item.unit;
            document.getElementById('itemCost').value = item.costPrice || item.cost || '';
            document.getElementById('minStock').value = item.minStock;
            this.editingId = item.id;
        } else {
            title.textContent = 'Add Inventory Item';
            form.reset();
            document.getElementById('inventoryId').value = '';
            this.editingId = null;
        }

        modal.classList.add('active');
    },

    async saveInventoryItem() {
        const item = {
            name: document.getElementById('itemName').value,
            category: document.getElementById('itemCategory').value,
            quantity: parseFloat(document.getElementById('itemQuantity').value),
            unit: document.getElementById('itemUnit').value,
            costPrice: parseFloat(document.getElementById('itemCost').value),
            minStock: parseFloat(document.getElementById('minStock').value)
        };

        try {
            if (this.editingId) {
                item.id = this.editingId;
                await db.updateInventoryItem(item);
                app.showToast('Item updated successfully', 'success');
            } else {
                await db.addInventoryItem(item);
                app.showToast('Item added successfully', 'success');
            }

            document.getElementById('inventoryModal').classList.remove('active');
            await this.load();
        } catch (error) {
            app.showToast('Error saving item', 'error');
            console.error(error);
        }
    },

    async editItem(id) {
        const item = await db.get(STORES.INVENTORY, id);
        if (item) {
            this.openModal(item);
        }
    },

    async deleteItem(id) {
        if (confirm('Are you sure you want to delete this item?')) {
            try {
                await db.deleteInventoryItem(id);
                app.showToast('Item deleted successfully', 'success');
                await this.load();
            } catch (error) {
                app.showToast('Error deleting item', 'error');
                console.error(error);
            }
        }
    },

    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }
};
