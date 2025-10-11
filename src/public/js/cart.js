let currentCartId = null;

const createCartBtn = document.getElementById('createCartBtn');
const cartIdDisplay = document.getElementById('cartIdDisplay');
const currentCartIdSpan = document.getElementById('currentCartId');
const productsList = document.getElementById('productsList');
const cartContents = document.getElementById('cartContents');

// Crear carrito
createCartBtn.addEventListener('click', async () => {
    try {
        const response = await fetch('/api/carts', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (response.ok) {
            const cart = await response.json();
            currentCartId = cart.id;
            currentCartIdSpan.textContent = currentCartId;
            cartIdDisplay.style.display = 'block';
            loadCartContents();
        } else {
            alert('Error al crear el carrito');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al crear el carrito');
    }
});

// Cargar productos disponibles
async function loadProducts() {
    try {
        const response = await fetch('/api/products');
        if (response.ok) {
            const products = await response.json();
            productsList.innerHTML = '';

            products.forEach(product => {
                const productCard = `
                    <div class="card mb-3">
                        <div class="card-body">
                            <h5 class="card-title">${product.title}</h5>
                            <p class="card-text">${product.description}</p>
                            <p class="card-text"><strong>Precio:</strong> $${product.price}</p>
                            <button class="btn btn-success add-to-cart" data-product-id="${product.id}">Agregar al Carrito</button>
                        </div>
                    </div>
                `;
                productsList.innerHTML += productCard;
            });

            // Agregar event listeners a los botones
            document.querySelectorAll('.add-to-cart').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const productId = parseInt(e.target.getAttribute('data-product-id'));
                    addToCart(productId);
                });
            });
        }
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

// Agregar producto al carrito
async function addToCart(productId) {
    if (!currentCartId) {
        alert('Primero crea un carrito');
        return;
    }

    try {
        const response = await fetch(`/api/carts/${currentCartId}/product/${productId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (response.ok) {
            loadCartContents();
        } else {
            alert('Error al agregar producto al carrito');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al agregar producto al carrito');
    }
}

// Cargar contenido del carrito
async function loadCartContents() {
    if (!currentCartId) {
        cartContents.innerHTML = '<p>No hay carrito seleccionado.</p>';
        return;
    }

    try {
        const response = await fetch(`/api/carts/${currentCartId}`);
        if (response.ok) {
            const products = await response.json();
            if (products.length === 0) {
                cartContents.innerHTML = '<p>El carrito está vacío.</p>';
            } else {
                let html = '<ul class="list-group">';
                products.forEach(item => {
                    html += `<li class="list-group-item">Producto ID: ${item.product}, Cantidad: ${item.quantity}</li>`;
                });
                html += '</ul>';
                cartContents.innerHTML = html;
            }
        } else {
            cartContents.innerHTML = '<p>Error al cargar el carrito.</p>';
        }
    } catch (error) {
        console.error('Error loading cart:', error);
        cartContents.innerHTML = '<p>Error al cargar el carrito.</p>';
    }
}

// Cargar productos al cargar la página
loadProducts();
