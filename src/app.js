import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import handlebars from 'express-handlebars';
import productsRouter from './routes/products.router.js';
import cartsRouter from './routes/carts.router.js';
import viewsRouter from './routes/views.router.js';
import ProductManager from './managers/ProductManager.js';

const app = express();
const server = createServer(app);
const io = new Server(server);
const productManager = new ProductManager();

app.set('views', './src/views');

// Configurar Handlebars
app.engine('handlebars', handlebars.engine({
    defaultLayout: 'main',
    layoutsDir: './src/views/layouts',
    partialsDir: './src/views/partials'
}));
app.set('view engine', 'handlebars');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('./src/public'));

app.use('/api/products', productsRouter);
app.use('/api/carts', cartsRouter);
app.use('/', viewsRouter);

// Socket.io connection
io.on('connection', (socket) => {
    console.log('Cliente conectado:', socket.id);

    // Enviar productos iniciales
    socket.on('getProducts', async () => {
        const products = await productManager.getProducts();
        socket.emit('updateProducts', products);
    });

    // Agregar producto
    socket.on('addProduct', async (productData) => {
        const addedProduct = await productManager.addProduct(productData);
        if (addedProduct) {
            const products = await productManager.getProducts();
            io.emit('updateProducts', products);
        }
    });

    // Eliminar producto
    socket.on('deleteProduct', async (productId) => {
        const success = await productManager.deleteProduct(productId);
        if (success) {
            const products = await productManager.getProducts();
            io.emit('updateProducts', products);
        }
    });

    socket.on('disconnect', () => {
        console.log('Cliente desconectado:', socket.id);
    });
});

// Hacer io disponible en las rutas
app.set('io', io);

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Algo salió mal!' });
});

app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
});


const PORT = process.env.PORT || 8080;
server.listen(PORT, () => {
    console.log(`Servidor corriendo en puerto ${PORT}`);
});

export default app;
