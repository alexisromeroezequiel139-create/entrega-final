import { Router } from 'express';
import ProductManager from '../managers/ProductManager.js';

const router = Router();
const productManager = new ProductManager();

// GET /api/products
router.get('/', async (req, res) => {
    const { limit = 10, page = 1, sort, query } = req.query;

    const options = {
        limit: parseInt(limit),
        page: parseInt(page),
        sort: sort ? { price: sort === 'asc' ? 1 : -1 } : undefined,
        lean: true
    };

    if (query) {
        options.query = { category: query };
    }

    try {
        const result = await productManager.getProductsPaginated(options);
        const baseUrl = `${req.protocol}://${req.get('host')}`;
        res.json({
            status: 'success',
            payload: result.docs,
            totalPages: result.totalPages,
            prevPage: result.prevPage,
            nextPage: result.nextPage,
            page: result.page,
            hasPrevPage: result.hasPrevPage,
            hasNextPage: result.hasNextPage,
            prevLink: result.hasPrevPage ? `${baseUrl}/api/products?limit=${limit}&page=${result.prevPage}${sort ? `&sort=${sort}` : ''}${query ? `&query=${query}` : ''}` : null,
            nextLink: result.hasNextPage ? `${baseUrl}/api/products?limit=${limit}&page=${result.nextPage}${sort ? `&sort=${sort}` : ''}${query ? `&query=${query}` : ''}` : null
        });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Error retrieving products' });
    }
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
