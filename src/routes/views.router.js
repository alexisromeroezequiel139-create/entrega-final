import { Router } from 'express';
import ProductManager from '../managers/ProductManager.js';

const router = Router();
const productManager = new ProductManager();

// GET / - Home page with products list
router.get('/', async (req, res) => {
    try {
        const products = await productManager.getProducts();
        res.render('home', {
            title: 'Home - Productos',
            products: products
        });
    } catch (error) {
        console.error('Error rendering home:', error);
        res.status(500).send('Error interno del servidor');
    }
});

// GET /realtimeproducts - Real time products page
router.get('/realtimeproducts', async (req, res) => {
    try {
        const products = await productManager.getProducts();
        res.render('realTimeProducts', {
            title: 'Productos en Tiempo Real',
            products: products
        });
    } catch (error) {
        console.error('Error rendering realTimeProducts:', error);
        res.status(500).send('Error interno del servidor');
    }
});

// GET /cart - Cart page
router.get('/cart', async (req, res) => {
    try {
        const products = await productManager.getProducts();
        res.render('cart', {
            title: 'Carrito de Compras',
            products: products
        });
    } catch (error) {
        console.error('Error rendering cart:', error);
        res.status(500).send('Error interno del servidor');
    }
});

export default router;
