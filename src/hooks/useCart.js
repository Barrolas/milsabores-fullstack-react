/**
 * @fileoverview Hook personalizado para manejo del carrito de compras
 * Migrado desde js/productos.js con funcionalidades completas
 */

import { useState, useEffect, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { formatPrice } from '../utils/formatters';

// ====================================================================================
// HOOK PRINCIPAL
// ====================================================================================

/**
 * Hook para manejo del carrito de compras
 * @param {object} productsDB - Base de datos de productos (opcional, se puede pasar desde props)
 * @returns {object} Objeto con todas las funciones y estado del carrito
 */
export const useCart = (productsDB = null) => {
    // Estado del carrito usando localStorage
    const [cart, setCart, removeCart, clearAll] = useLocalStorage('milSaboresCart', []);
    
    // Estado para productos (se puede pasar desde props o usar contexto)
    const [products, setProducts] = useState(productsDB);

    // ====================================================================================
    // FUNCIONES AUXILIARES
    // ====================================================================================

    /**
     * Obtiene un producto por su ID
     * @param {string} productId - ID del producto
     * @returns {object|null} Producto encontrado o null
     */
    const getProductById = useCallback((productId) => {
        if (!products) {
            console.warn('Base de datos de productos no disponible');
            return null;
        }

        // Si products es un objeto con categorías (formato original)
        if (products.categorias) {
            const allProducts = {};
            Object.values(products.categorias).forEach(categoria => {
                categoria.productos.forEach(producto => {
                    allProducts[producto.id] = producto;
                });
            });
            return allProducts[productId] || null;
        }

        // Si products es un array o objeto plano
        if (Array.isArray(products)) {
            return products.find(p => p.id === productId) || null;
        }

        return products[productId] || null;
    }, [products]);

    /**
     * Obtiene todos los productos en formato indexado por ID
     * @returns {object} Objeto con productos indexados por ID
     */
    const getAllProducts = useCallback(() => {
        if (!products) return {};

        if (products.categorias) {
            const allProducts = {};
            Object.values(products.categorias).forEach(categoria => {
                categoria.productos.forEach(producto => {
                    allProducts[producto.id] = producto;
                });
            });
            return allProducts;
        }

        if (Array.isArray(products)) {
            const allProducts = {};
            products.forEach(producto => {
                allProducts[producto.id] = producto;
            });
            return allProducts;
        }

        return products;
    }, [products]);

    // ====================================================================================
    // FUNCIONES DEL CARRITO
    // ====================================================================================

    /**
     * Agrega un producto al carrito
     * @param {string} productId - ID del producto a agregar
     * @param {number} quantity - Cantidad a agregar (default: 1)
     */
    const addToCart = useCallback((productId, quantity = 1) => {
        console.log('🛒 Adding to cart:', productId, 'quantity:', quantity);
        
        const producto = getProductById(productId);
        if (!producto) {
            console.error('❌ Producto not found:', productId);
            return;
        }

        console.log('📦 Product found:', producto.nombre);

        setCart(currentCart => {
            // Buscar si el producto ya está en el carrito
            const existingItem = currentCart.find(item => item.id === productId);
            
            if (existingItem) {
                // Si ya existe, agregar la cantidad especificada
                const updatedCart = currentCart.map(item =>
                    item.id === productId
                        ? { ...item, cantidad: item.cantidad + quantity }
                        : item
                );
                console.log('➕ Adding to existing item, new quantity:', existingItem.cantidad + quantity);
                return updatedCart;
            } else {
                // Si no existe, agregarlo con la cantidad especificada
                const newItem = {
                    id: productId,
                    nombre: producto.nombre,
                    precio: producto.precio,
                    cantidad: quantity,
                    imagen: producto.imagen
                };
                console.log('🆕 Adding new item to cart');
                return [...currentCart, newItem];
            }
        });

        console.log(`✅ ${producto.nombre} agregado al carrito`);
    }, [getProductById, setCart]);

    /**
     * Elimina un producto del carrito
     * @param {string} productId - ID del producto a eliminar
     */
    const removeFromCart = useCallback((productId) => {
        setCart(currentCart => {
            const updatedCart = currentCart.filter(item => item.id !== productId);
            const removedItem = currentCart.find(item => item.id === productId);
            if (removedItem) {
                console.log(`ℹ️ ${removedItem.nombre} eliminado del carrito`);
            }
            return updatedCart;
        });
    }, [setCart]);

    /**
     * Actualiza la cantidad de un producto en el carrito
     * @param {string} productId - ID del producto
     * @param {number} newQuantity - Nueva cantidad
     */
    const updateQuantity = useCallback((productId, newQuantity) => {
        if (newQuantity <= 0) {
            removeFromCart(productId);
            return;
        }

        setCart(currentCart =>
            currentCart.map(item =>
                item.id === productId
                    ? { ...item, cantidad: newQuantity }
                    : item
            )
        );
    }, [setCart, removeFromCart]);

    /**
     * Cambia la cantidad de un producto en el carrito (incrementa/decrementa)
     * @param {string} productId - ID del producto
     * @param {number} change - Cambio en la cantidad (+1 o -1)
     */
    const changeCartItemQuantity = useCallback((productId, change) => {
        const item = cart.find(item => item.id === productId);
        if (!item) return;
        
        const newQuantity = item.cantidad + change;
        
        if (newQuantity <= 0) {
            removeFromCart(productId);
            return;
        }
        
        updateQuantity(productId, newQuantity);
    }, [cart, updateQuantity, removeFromCart]);

    /**
     * Limpia todo el carrito
     */
    const clearCart = useCallback(() => {
        setCart([]);
        console.log('ℹ️ Carrito vaciado');
    }, [setCart]);

    // ====================================================================================
    // FUNCIONES DE CÁLCULO
    // ====================================================================================

    /**
     * Obtiene el total de items en el carrito
     * @returns {number} Total de items
     */
    const getTotalItems = useCallback(() => {
        return cart.reduce((sum, item) => sum + item.cantidad, 0);
    }, [cart]);

    /**
     * Obtiene el precio total del carrito
     * @returns {number} Precio total
     */
    const getTotalPrice = useCallback(() => {
        return cart.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
    }, [cart]);

    /**
     * Obtiene el precio total formateado del carrito
     * @returns {string} Precio total formateado
     */
    const getFormattedTotalPrice = useCallback(() => {
        return formatPrice(getTotalPrice());
    }, [getTotalPrice]);

    /**
     * Obtiene el precio total de un item específico
     * @param {string} productId - ID del producto
     * @returns {number} Precio total del item
     */
    const getItemTotalPrice = useCallback((productId) => {
        const item = cart.find(item => item.id === productId);
        return item ? item.precio * item.cantidad : 0;
    }, [cart]);

    /**
     * Obtiene el precio total formateado de un item específico
     * @param {string} productId - ID del producto
     * @returns {string} Precio total formateado del item
     */
    const getFormattedItemTotalPrice = useCallback((productId) => {
        return formatPrice(getItemTotalPrice(productId));
    }, [getItemTotalPrice]);

    // ====================================================================================
    // FUNCIONES DE VALIDACIÓN
    // ====================================================================================

    /**
     * Verifica si un producto está en el carrito
     * @param {string} productId - ID del producto
     * @returns {boolean} true si está en el carrito, false si no
     */
    const isInCart = useCallback((productId) => {
        return cart.some(item => item.id === productId);
    }, [cart]);

    /**
     * Obtiene la cantidad de un producto en el carrito
     * @param {string} productId - ID del producto
     * @returns {number} Cantidad en el carrito (0 si no está)
     */
    const getItemQuantity = useCallback((productId) => {
        const item = cart.find(item => item.id === productId);
        return item ? item.cantidad : 0;
    }, [cart]);

    /**
     * Verifica si el carrito está vacío
     * @returns {boolean} true si está vacío, false si no
     */
    const isEmpty = useCallback(() => {
        return cart.length === 0;
    }, [cart]);

    // ====================================================================================
    // FUNCIONES DE UTILIDAD
    // ====================================================================================

    /**
     * Obtiene información completa de un item del carrito
     * @param {string} productId - ID del producto
     * @returns {object|null} Item completo con información del producto
     */
    const getCartItem = useCallback((productId) => {
        const cartItem = cart.find(item => item.id === productId);
        if (!cartItem) return null;

        const product = getProductById(productId);
        if (!product) return cartItem;

        return {
            ...cartItem,
            product: product,
            totalPrice: cartItem.precio * cartItem.cantidad,
            formattedTotalPrice: formatPrice(cartItem.precio * cartItem.cantidad)
        };
    }, [cart, getProductById]);

    /**
     * Obtiene todos los items del carrito con información completa
     * @returns {array} Array de items con información completa
     */
    const getCartItemsWithDetails = useCallback(() => {
        return cart.map(item => getCartItem(item.id)).filter(Boolean);
    }, [cart, getCartItem]);

    /**
     * Aplica un descuento al carrito
     * @param {number} discountPercentage - Porcentaje de descuento (0-100)
     * @returns {object} Información del descuento aplicado
     */
    const applyDiscount = useCallback((discountPercentage) => {
        const totalPrice = getTotalPrice();
        const discountAmount = Math.round((totalPrice * discountPercentage) / 100);
        const finalPrice = totalPrice - discountAmount;

        return {
            originalPrice: totalPrice,
            discountAmount: discountAmount,
            finalPrice: finalPrice,
            discountPercentage: discountPercentage,
            formattedOriginalPrice: formatPrice(totalPrice),
            formattedDiscountAmount: formatPrice(discountAmount),
            formattedFinalPrice: formatPrice(finalPrice)
        };
    }, [getTotalPrice]);

    // ====================================================================================
    // EFECTOS
    // ====================================================================================

    // Actualizar productos si se pasan como prop
    useEffect(() => {
        if (productsDB) {
            setProducts(productsDB);
        }
    }, [productsDB]);

    // ====================================================================================
    // RETORNO DEL HOOK
    // ====================================================================================

    return {
        // Estado del carrito
        cart,
        setCart,
        removeCart,
        clearAll,

        // Funciones principales del carrito
        addToCart,
        removeFromCart,
        updateQuantity,
        changeCartItemQuantity,
        clearCart,

        // Funciones de cálculo
        getTotalItems,
        getTotalPrice,
        getFormattedTotalPrice,
        getItemTotalPrice,
        getFormattedItemTotalPrice,

        // Funciones de validación
        isInCart,
        getItemQuantity,
        isEmpty,

        // Funciones de utilidad
        getCartItem,
        getCartItemsWithDetails,
        applyDiscount,

        // Funciones auxiliares
        getProductById,
        getAllProducts,

        // Estado de productos
        products,
        setProducts
    };
};

// ====================================================================================
// HOOKS ESPECIALIZADOS
// ====================================================================================

/**
 * Hook especializado para el contador del carrito
 * @param {object} productsDB - Base de datos de productos
 * @returns {object} { totalItems, totalPrice, formattedTotalPrice, isEmpty }
 */
export const useCartCounter = (productsDB = null) => {
    const { getTotalItems, getTotalPrice, getFormattedTotalPrice, isEmpty } = useCart(productsDB);
    
    return {
        totalItems: getTotalItems(),
        totalPrice: getTotalPrice(),
        formattedTotalPrice: getFormattedTotalPrice(),
        isEmpty: isEmpty()
    };
};

/**
 * Hook especializado para operaciones rápidas del carrito
 * @param {object} productsDB - Base de datos de productos
 * @returns {object} { addToCart, removeFromCart, isInCart, getItemQuantity }
 */
export const useCartActions = (productsDB = null) => {
    const { addToCart, removeFromCart, isInCart, getItemQuantity } = useCart(productsDB);
    
    return {
        addToCart,
        removeFromCart,
        isInCart,
        getItemQuantity
    };
};

// ====================================================================================
// CONSTANTES
// ====================================================================================

export const CART_CONSTANTS = {
    STORAGE_KEY: 'milSaboresCart',
    MAX_QUANTITY: 99,
    MIN_QUANTITY: 1,
    DEFAULT_QUANTITY: 1
};

// ====================================================================================
// EXPORTACIONES POR DEFECTO
// ====================================================================================

export default {
    useCart,
    useCartCounter,
    useCartActions,
    CART_CONSTANTS
};
