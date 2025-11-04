const socket = io();

const addProductForm = document.getElementById('addProductForm');
const productsList = document.getElementById('productsList');

// Agregar producto
addProductForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const product = {
        title: document.getElementById('title').value,
        description: document.getElementById('description').value,
        code: document.getElementById('code').value,
        price: parseFloat(document.getElementById('price').value),
        stock: parseInt(document.getElementById('stock').value),
        category: document.getElementById('category').value
    };

    socket.emit('addProduct', product);

    // Limpiar formulario
    addProductForm.reset();
});

// Eliminar producto
productsList.addEventListener('click', (e) => {
    if (e.target.classList.contains('delete-product')) {
        const productId = parseInt(e.target.getAttribute('data-product-id'));
        socket.emit('deleteProduct', productId);
    }
});

// Actualizar lista de productos
socket.on('updateProducts', (products) => {
    productsList.innerHTML = '';

    products.forEach(product => {
        const productCard = `
            <div class="col-md-6 mb-3" data-product-id="${product.id}">
                <div class="card">
                    <div class="card-body">
                        <h5 class="card-title">${product.title}</h5>
                        <p class="card-text">${product.description}</p>
                        <p class="card-text"><strong>Código:</strong> ${product.code}</p>
                        <p class="card-text"><strong>Precio:</strong> $${product.price}</p>
                        <p class="card-text"><strong>Stock:</strong> ${product.stock}</p>
                        <p class="card-text"><strong>Categoría:</strong> ${product.category}</p>
                        ${product.status ? '<span class="badge bg-success">Activo</span>' : '<span class="badge bg-danger">Inactivo</span>'}
                        <button class="btn btn-danger btn-sm mt-2 delete-product" data-product-id="${product.id}">Eliminar</button>
                    </div>
                </div>
            </div>
        `;
        productsList.innerHTML += productCard;
    });
});
