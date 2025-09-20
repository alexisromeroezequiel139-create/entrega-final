import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class CartManager {
    constructor() {
        this.path = path.join(__dirname, '../data/carts.json');
        this.init();
    }

    async init() {
        try {
            await fs.access(this.path);
        } catch {
            await fs.writeFile(this.path, JSON.stringify([], null, 2));
        }
    }

    async createCart() {
        try {
            const carts = await this.getCarts();
            const newId = carts.length > 0 ? Math.max(...carts.map(c => c.id)) + 1 : 1;
            const newCart = { id: newId, products: [] };
            carts.push(newCart);
            await fs.writeFile(this.path, JSON.stringify(carts, null, 2));
            return newCart;
        } catch (error) {
            console.error('Error creating cart:', error);
            return null;
        }
    }

    async getCarts() {
        try {
            const data = await fs.readFile(this.path, 'utf-8');
            return JSON.parse(data);
        } catch (error) {
            console.error('Error reading carts:', error);
            return [];
        }
    }

    async getCartById(id) {
        try {
            const carts = await this.getCarts();
            return carts.find(cart => cart.id === id);
        } catch (error) {
            console.error('Error getting cart by ID:', error);
            return null;
        }
    }

    async addProductToCart(cartId, productId) {
        try {
            const carts = await this.getCarts();
            const cartIndex = carts.findIndex(cart => cart.id === cartId);
            if (cartIndex === -1) return null;

            const cart = carts[cartIndex];
            const existingProduct = cart.products.find(p => p.product === productId);

            if (existingProduct) {
                existingProduct.quantity += 1;
            } else {
                cart.products.push({ product: productId, quantity: 1 });
            }

            carts[cartIndex] = cart;
            await fs.writeFile(this.path, JSON.stringify(carts, null, 2));
            return cart;
        } catch (error) {
            console.error('Error adding product to cart:', error);
            return null;
        }
    }
}

export default CartManager;
