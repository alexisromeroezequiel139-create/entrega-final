import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class ProductManager {
    constructor() {
        this.path = path.join(__dirname, '../data/product.json');
        this.init();
    }

    async init() {
        try {
            await fs.access(this.path);
        } catch {
            await fs.writeFile(this.path, JSON.stringify([], null, 2));
        }
    }

    async getProducts() {
        try {
            const data = await fs.readFile(this.path, 'utf-8');
            return JSON.parse(data);
        } catch (error) {
            console.error('Error reading products:', error);
            return [];
        }
    }

    async getProductById(id) {
        try {
            const products = await this.getProducts();
            return products.find(product => product.id === id);
        } catch (error) {
            console.error('Error getting product by ID:', error);
            return null;
        }
    }

    async addProduct(product) {
        try {
            const products = await this.getProducts();
            const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;

            // Agregar campos por defecto según los requisitos
            const newProduct = {
                id: newId,
                status: true, // Campo requerido por defecto
                thumbnails: [], // Campo requerido como array vacío por defecto
                ...product
            };

            products.push(newProduct);
            await fs.writeFile(this.path, JSON.stringify(products, null, 2));
            return newProduct;
        } catch (error) {
            console.error('Error adding product:', error);
            return null;
        }
    }

    async updateProduct(id, updatedFields) {
        try {
            const products = await this.getProducts();
            const index = products.findIndex(product => product.id === id);
            if (index === -1) return null;

            products[index] = { ...products[index], ...updatedFields };
            await fs.writeFile(this.path, JSON.stringify(products, null, 2));
            return products[index];
        } catch (error) {
            console.error('Error updating product:', error);
            return null;
        }
    }

    async deleteProduct(id) {
        try {
            const products = await this.getProducts();
            const filteredProducts = products.filter(product => product.id !== id);
            if (filteredProducts.length === products.length) return false;

            await fs.writeFile(this.path, JSON.stringify(filteredProducts, null, 2));
            return true;
        } catch (error) {
            console.error('Error deleting product:', error);
            return false;
        }
    }
}

export default ProductManager;
