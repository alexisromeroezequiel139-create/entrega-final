import Product from '../models/Product.js';

class ProductManager {
    async getProducts() {
        try {
            return await Product.find();
        } catch (error) {
            console.error('Error reading products:', error);
            return [];
        }
    }

    async getProductsPaginated(options = {}) {
        try {
            const result = await Product.paginate({}, options);
            return result;
        } catch (error) {
            console.error('Error getting paginated products:', error);
            return { docs: [], totalDocs: 0, limit: options.limit || 10, page: options.page || 1, totalPages: 0 };
        }
    }

    async getProductById(id) {
        try {
            return await Product.findById(id);
        } catch (error) {
            console.error('Error getting product by ID:', error);
            return null;
        }
    }

    async addProduct(product) {
        try {
            // Agregar campos por defecto según los requisitos
            const newProduct = {
                status: true, // Campo requerido por defecto
                thumbnails: [], // Campo requerido como array vacío por defecto
                ...product
            };

            const addedProduct = new Product(newProduct);
            await addedProduct.save();
            return addedProduct;
        } catch (error) {
            console.error('Error adding product:', error);
            return null;
        }
    }

    async updateProduct(id, updatedFields) {
        try {
            return await Product.findByIdAndUpdate(id, updatedFields, { new: true });
        } catch (error) {
            console.error('Error updating product:', error);
            return null;
        }
    }

    async deleteProduct(id) {
        try {
            const result = await Product.findByIdAndDelete(id);
            return result !== null;
        } catch (error) {
            console.error('Error deleting product:', error);
            return false;
        }
    }
}

export default ProductManager;
