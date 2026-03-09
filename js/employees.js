/**
 * AMAYA RESTAURANT - Employee Management Module
 * Handles staff records and payroll
 */

const employees = {
    staff: [],
    editingId: null,

    async load() {
        this.staff = await db.getEmployees();
        this.renderEmployeesTable();
        this.setupEventListeners();
    },

    setupEventListeners() {
        // Add button
        document.getElementById('addEmployeeBtn')?.addEventListener('click', () => {
            this.openModal();
        });

        // Form submit
        document.getElementById('employeeForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveEmployee();
        });
    },

    renderEmployeesTable() {
        const tbody = document.getElementById('employeesTableBody');
        if (!tbody) return;

        if (this.staff.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No employees found</td></tr>';
            return;
        }

        tbody.innerHTML = this.staff.map(emp => {
            const status = emp.status || 'active';
            return `
                <tr>
                    <td>EMP-${String(emp.id).padStart(4, '0')}</td>
                    <td>${emp.name}</td>
                    <td>${this.capitalize(emp.position)}</td>
                    <td>${emp.contact}</td>
                    <td>${new Date(emp.joinDate).toLocaleDateString()}</td>
                    <td><span class="status-badge ${status === 'active' ? 'status-in-stock' : 'status-out'}">${status}</span></td>
                    <td>
                        <button class="btn btn-sm btn-secondary" onclick="employees.editEmployee(${emp.id})">Edit</button>
                        <button class="btn btn-sm btn-danger" onclick="employees.deleteEmployee(${emp.id})">Delete</button>
                    </td>
                </tr>
            `;
        }).join('');
    },

    openModal(employee = null) {
        const modal = document.getElementById('employeeModal');
        const title = document.getElementById('employeeModalTitle');
        const form = document.getElementById('employeeForm');

        if (employee) {
            title.textContent = 'Edit Employee';
            document.getElementById('employeeId').value = employee.id;
            document.getElementById('empName').value = employee.name;
            document.getElementById('empPosition').value = employee.position;
            document.getElementById('empContact').value = employee.contact;
            document.getElementById('empEmail').value = employee.email || '';
            document.getElementById('empSalary').value = employee.salary;
            document.getElementById('empJoinDate').value = employee.joinDate;
            this.editingId = employee.id;
        } else {
            title.textContent = 'Add Employee';
            form.reset();
            document.getElementById('employeeId').value = '';
            document.getElementById('empJoinDate').value = new Date().toISOString().split('T')[0];
            this.editingId = null;
        }

        modal.classList.add('active');
    },

    async saveEmployee() {
        const employee = {
            name: document.getElementById('empName').value,
            position: document.getElementById('empPosition').value,
            contact: document.getElementById('empContact').value,
            email: document.getElementById('empEmail').value,
            salary: parseFloat(document.getElementById('empSalary').value),
            joinDate: document.getElementById('empJoinDate').value,
            status: 'active'
        };

        try {
            if (this.editingId) {
                employee.id = this.editingId;
                await db.updateEmployee(employee);
                app.showToast('Employee updated successfully', 'success');
            } else {
                await db.addEmployee(employee);
                app.showToast('Employee added successfully', 'success');
            }

            document.getElementById('employeeModal').classList.remove('active');
            await this.load();
        } catch (error) {
            app.showToast('Error saving employee', 'error');
            console.error(error);
        }
    },

    async editEmployee(id) {
        const employee = await db.get(STORES.EMPLOYEES, id);
        if (employee) {
            this.openModal(employee);
        }
    },

    async deleteEmployee(id) {
        if (confirm('Are you sure you want to delete this employee?')) {
            try {
                await db.deleteEmployee(id);
                app.showToast('Employee deleted successfully', 'success');
                await this.load();
            } catch (error) {
                app.showToast('Error deleting employee', 'error');
                console.error(error);
            }
        }
    },

    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }
};
