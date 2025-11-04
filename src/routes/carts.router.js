import { Router } from 'express';
import CartManager from '../managers/CartManager.js';

const router = Router();
const cartManager = new CartManager();

// POST /api/carts
router.post('/', async (req, res) => {
    const newCart = await cartManager.createCart();
    if (newCart) {
        res.status(201).json(newCart);
    } else {
        res.status(500).json({ error: 'Error al crear el carrito.' });
    }
});

// GET /api/carts/:cid
router.get('/:cid', async (req, res) => {
    const cid = parseInt(req.params.cid);
    const cart = await cartManager.getCartById(cid);

    if (cart) {
        res.json(cart.products);
    } else {
        res.status(404).json({ error: 'Carrito no encontrado.' });
    }
});

// POST /api/carts/:cid/product/:pid
router.post('/:cid/product/:pid', async (req, res) => {
    const cid = parseInt(req.params.cid);
    const pid = parseInt(req.params.pid);
    
    const updatedCart = await cartManager.addProductToCart(cid, pid);

    if (updatedCart) {
        res.json(updatedCart);
    } else {
        res.status(404).json({ error: 'Carrito o producto no encontrado.' });
    }
});

export default router;