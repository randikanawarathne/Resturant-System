/**
 * AMAYA RESTAURANT - Food Recipes Module
 * Handles recipe management and menu items
 */

const recipes = {
    recipes: [],
    editingId: null,
    ingredientCount: 0,

    async load() {
        this.recipes = await db.getRecipes();
        this.renderRecipes();
        this.setupEventListeners();
    },

    setupEventListeners() {
        // Add button
        document.getElementById('addRecipeBtn')?.addEventListener('click', () => {
            this.openModal();
        });

        // Form submit
        document.getElementById('recipeForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveRecipe();
        });

        // Add ingredient button
        document.getElementById('addIngredientBtn')?.addEventListener('click', () => {
            this.addIngredientRow();
        });
    },

    renderRecipes() {
        const grid = document.getElementById('recipesGrid');
        if (!grid) return;

        if (this.recipes.length === 0) {
            grid.innerHTML = '<p style="text-align: center; color: #7f8c8d;">No recipes found. Add your first recipe!</p>';
            return;
        }

        grid.innerHTML = this.recipes.map(recipe => `
            <div class="recipe-card">
                <h3>${recipe.name}</h3>
                <span class="recipe-category">${this.capitalize(recipe.category)}</span>
                <p style="color: #7f8c8d; margin: 10px 0; font-size: 0.9rem;">${recipe.description || 'No description'}</p>
                <div class="recipe-price">Rs. ${parseFloat(recipe.price).toFixed(2)}</div>
                <div style="margin-top: 15px;">
                    <button class="btn btn-sm btn-secondary" onclick="recipes.viewRecipe(${recipe.id})">View</button>
                    <button class="btn btn-sm btn-secondary" onclick="recipes.editRecipe(${recipe.id})">Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="recipes.deleteRecipe(${recipe.id})">Delete</button>
                </div>
            </div>
        `).join('');
    },

    openModal(recipe = null) {
        const modal = document.getElementById('recipeModal');
        const title = document.getElementById('recipeModalTitle');
        const form = document.getElementById('recipeForm');

        // Clear ingredients
        document.getElementById('ingredientsList').innerHTML = '';
        this.ingredientCount = 0;

        if (recipe) {
            title.textContent = 'Edit Recipe';
            document.getElementById('recipeId').value = recipe.id;
            document.getElementById('recipeName').value = recipe.name;
            document.getElementById('recipeCategory').value = recipe.category;
            document.getElementById('recipePrice').value = recipe.price;
            document.getElementById('recipeDescription').value = recipe.description || '';
            document.getElementById('recipeInstructions').value = recipe.instructions || '';

            // Load ingredients
            if (recipe.ingredients && recipe.ingredients.length > 0) {
                recipe.ingredients.forEach(ing => this.addIngredientRow(ing));
            }

            this.editingId = recipe.id;
        } else {
            title.textContent = 'Add Recipe';
            form.reset();
            document.getElementById('recipeId').value = '';
            this.editingId = null;
            this.addIngredientRow();
        }

        modal.classList.add('active');
    },

    addIngredientRow(ingredient = null) {
        const container = document.getElementById('ingredientsList');
        const index = this.ingredientCount++;

        const row = document.createElement('div');
        row.className = 'ingredient-row';
        row.innerHTML = `
            <input type="text" placeholder="Ingredient name" class="ing-name" value="${ingredient ? ingredient.name : ''}" required>
            <input type="number" placeholder="Qty" step="0.01" class="ing-qty" value="${ingredient ? ingredient.quantity : ''}" required>
            <select class="ing-unit">
                <option value="kg" ${ingredient && ingredient.unit === 'kg' ? 'selected' : ''}>KG</option>
                <option value="g" ${ingredient && ingredient.unit === 'g' ? 'selected' : ''}>Grams</option>
                <option value="liters" ${ingredient && ingredient.unit === 'liters' ? 'selected' : ''}>Liters</option>
                <option value="ml" ${ingredient && ingredient.unit === 'ml' ? 'selected' : ''}>ML</option>
                <option value="pieces" ${ingredient && ingredient.unit === 'pieces' ? 'selected' : ''}>Pieces</option>
            </select>
            <span class="remove-ingredient" onclick="this.parentElement.remove()">&times;</span>
        `;
        container.appendChild(row);
    },

    async saveRecipe() {
        const ingredients = [];
        document.querySelectorAll('.ingredient-row').forEach(row => {
            const name = row.querySelector('.ing-name').value;
            const quantity = parseFloat(row.querySelector('.ing-qty').value);
            const unit = row.querySelector('.ing-unit').value;
            if (name && quantity) {
                ingredients.push({ name, quantity, unit });
            }
        });

        const recipe = {
            name: document.getElementById('recipeName').value,
            category: document.getElementById('recipeCategory').value,
            price: parseFloat(document.getElementById('recipePrice').value),
            description: document.getElementById('recipeDescription').value,
            ingredients,
            instructions: document.getElementById('recipeInstructions').value
        };

        try {
            if (this.editingId) {
                recipe.id = this.editingId;
                await db.updateRecipe(recipe);
                app.showToast('Recipe updated successfully', 'success');
            } else {
                await db.addRecipe(recipe);
                app.showToast('Recipe added successfully', 'success');
            }

            document.getElementById('recipeModal').classList.remove('active');
            await this.load();
        } catch (error) {
            app.showToast('Error saving recipe', 'error');
            console.error(error);
        }
    },

    async viewRecipe(id) {
        const recipe = await db.get(STORES.RECIPES, id);
        if (!recipe) return;

        const modal = document.getElementById('recipeModal');
        document.getElementById('recipeModalTitle').textContent = recipe.name;
        
        // Create a read-only view
        const form = document.getElementById('recipeForm');
        form.innerHTML = `
            <div style="margin-bottom: 20px;">
                <h4>Details</h4>
                <p><strong>Category:</strong> ${this.capitalize(recipe.category)}</p>
                <p><strong>Price:</strong> Rs. ${parseFloat(recipe.price).toFixed(2)}</p>
                <p><strong>Description:</strong> ${recipe.description || 'N/A'}</p>
            </div>
            <div style="margin-bottom: 20px;">
                <h4>Ingredients</h4>
                ${recipe.ingredients && recipe.ingredients.length > 0 ? 
                    `<ul>${recipe.ingredients.map(ing => `<li>${ing.name}: ${ing.quantity} ${ing.unit}</li>`).join('')}</ul>` :
                    '<p>No ingredients listed</p>'
                }
            </div>
            <div style="margin-bottom: 20px;">
                <h4>Instructions</h4>
                <p style="white-space: pre-line;">${recipe.instructions || 'No instructions provided'}</p>
            </div>
            <button type="button" class="btn btn-secondary" onclick="recipes.load(); document.getElementById('recipeModal').classList.remove('active')">Close</button>
        `;

        modal.classList.add('active');
    },

    async editRecipe(id) {
        const recipe = await db.get(STORES.RECIPES, id);
        if (recipe) {
            this.openModal(recipe);
        }
    },

    async deleteRecipe(id) {
        if (confirm('Are you sure you want to delete this recipe?')) {
            try {
                await db.deleteRecipe(id);
                app.showToast('Recipe deleted successfully', 'success');
                await this.load();
            } catch (error) {
                app.showToast('Error deleting recipe', 'error');
                console.error(error);
            }
        }
    },

    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }
};
