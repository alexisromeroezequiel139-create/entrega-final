import { Router } from 'express';
import ProductManager from '../managers/ProductManager.js';

const router = Router();
const productManager = new ProductManager();

// GET /api/products
router.get('/', async (req, res) => {
    const { limit } = req.query;
    const products = await productManager.getProducts();

    if (limit) {
        const limitedProducts = products.slice(0, parseInt(limit));
        return res.json(limitedProducts);
    }
    res.json(products);
});

// GET /api/products/:pid
router.get('/:pid', async (req, res) => {
    const pid = parseInt(req.params.pid);
    const product = await productManager.getProductById(pid);

    if (product) {
        res.json(product);
    } else {
        res.status(404).json({ error: 'Producto no encontrado.' });
    }
});

// POST /api/products
router.post('/', async (req, res) => {
    const newProduct = req.body;
    if (!newProduct.title || !newProduct.description || !newProduct.code || !newProduct.price || !newProduct.stock || !newProduct.category) {
        return res.status(400).json({ error: 'Todos los campos son obligatorios.' });
    }
    const addedProduct = await productManager.addProduct(newProduct);
    if (addedProduct) {
        res.status(201).json(addedProduct);
        const io = req.app.get('io');
        if (io) {
            const products = await productManager.getProducts();
            io.emit('updateProducts', products);
        }
    } else {
        res.status(500).json({ error: 'Error al agregar el producto.' });
    }
});

// PUT /api/products/:pid
router.put('/:pid', async (req, res) => {
    const pid = parseInt(req.params.pid);
    const updatedFields = req.body;
    const updatedProduct = await productManager.updateProduct(pid, updatedFields);
    
    if (updatedProduct) {
        res.json(updatedProduct);
    } else {
        res.status(404).json({ error: 'Producto no encontrado.' });
    }
});

// DELETE /api/products/:pid
router.delete('/:pid', async (req, res) => {
    const pid = parseInt(req.params.pid);
    const success = await productManager.deleteProduct(pid);
    
    if (success) {
        res.status(204).send();
        const io = req.app.get('io');
        if (io) {
            const products = await productManager.getProducts();
            io.emit('updateProducts', products);
        }
    } else {
        res.status(404).json({ error: 'Producto no encontrado.' });
    }
});

export default router;
