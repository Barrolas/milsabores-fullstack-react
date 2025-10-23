/**
 * @fileoverview Hook personalizado para manejo de productos y filtrado
 * Migrado desde js/productos.js con funcionalidades de filtrado, búsqueda y ordenamiento
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { formatPrice } from '../utils/formatters';

// ====================================================================================
// HOOK PRINCIPAL
// ====================================================================================

/**
 * Hook para manejo de productos con filtrado, búsqueda y ordenamiento
 * @param {object} productsDB - Base de datos de productos
 * @returns {object} Objeto con todas las funciones y estado de productos
 */
export const useProducts = (productsDB) => {
    // Estado para los productos
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState({});
    
    // Estado para filtros
    const [selectedCategory, setSelectedCategory] = useState('todos');
    const [priceRange, setPriceRange] = useState({ min: 0, max: 999999 });
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('nombre');
    const [sortOrder, setSortOrder] = useState('asc');
    
    // Estado para filtros activos
    const [isPriceFilterActive, setIsPriceFilterActive] = useState(false);

    // ====================================================================================
    // FUNCIONES AUXILIARES
    // ====================================================================================

    /**
     * Obtiene todos los productos en formato plano
     * @returns {array} Array de todos los productos
     */
    const getAllProducts = useCallback(() => {
        if (!productsDB || !productsDB.categorias) {
            return [];
        }

        const allProducts = [];
        Object.values(productsDB.categorias).forEach(categoria => {
            categoria.productos.forEach(producto => {
                allProducts.push({
                    ...producto,
                    categoriaId: categoria.nombre,
                    categoriaKey: Object.keys(productsDB.categorias).find(
                        key => productosDB.categorias[key] === categoria
                    )
                });
            });
        });

        return allProducts;
    }, [productsDB]);

    /**
     * Obtiene todas las categorías
     * @returns {object} Objeto con categorías
     */
    const getAllCategories = useCallback(() => {
        if (!productsDB || !productsDB.categorias) {
            return {};
        }
        return productsDB.categorias;
    }, [productsDB]);

    /**
     * Obtiene un producto por su ID
     * @param {string} productId - ID del producto
     * @returns {object|null} Producto encontrado o null
     */
    const getProductById = useCallback((productId) => {
        const allProducts = getAllProducts();
        return allProducts.find(product => product.id === productId) || null;
    }, [getAllProducts]);

    /**
     * Obtiene productos por categoría
     * @param {string} categoryKey - Clave de la categoría
     * @returns {array} Array de productos de la categoría
     */
    const getProductsByCategory = useCallback((categoryKey) => {
        if (!productsDB || !productsDB.categorias || !productsDB.categorias[categoryKey]) {
            return [];
        }
        return productsDB.categorias[categoryKey].productos || [];
    }, [productsDB]);

    // ====================================================================================
    // FUNCIONES DE FILTRADO
    // ====================================================================================

    /**
     * Filtra productos por precio
     * @param {array} productos - Array de productos a filtrar
     * @param {number} minPrice - Precio mínimo
     * @param {number} maxPrice - Precio máximo
     * @returns {array} Array de productos filtrados
     */
    const filterByPrice = useCallback((productos, minPrice = 0, maxPrice = 999999) => {
        return productos.filter(producto => 
            producto.precio >= minPrice && producto.precio <= maxPrice
        );
    }, []);

    /**
     * Busca productos por término de búsqueda
     * @param {array} productos - Array de productos a buscar
     * @param {string} searchTerm - Término de búsqueda
     * @returns {array} Array de productos encontrados
     */
    const searchProducts = useCallback((productos, searchTerm) => {
        if (!searchTerm || searchTerm.trim() === '') {
            return productos;
        }

        const term = searchTerm.toLowerCase().trim();
        return productos.filter(producto => 
            producto.nombre.toLowerCase().includes(term) ||
            producto.descripcion.toLowerCase().includes(term) ||
            producto.descripcionDetallada?.toLowerCase().includes(term) ||
            producto.ingredientes?.toLowerCase().includes(term)
        );
    }, []);

    /**
     * Ordena productos según criterio especificado
     * @param {array} productos - Array de productos a ordenar
     * @param {string} sortBy - Criterio de ordenamiento
     * @param {string} sortOrder - Orden (asc/desc)
     * @returns {array} Array de productos ordenados
     */
    const sortProducts = useCallback((productos, sortBy = 'nombre', sortOrder = 'asc') => {
        const sortedProducts = [...productos].sort((a, b) => {
            let aValue, bValue;

            switch (sortBy) {
                case 'precio':
                    aValue = a.precio;
                    bValue = b.precio;
                    break;
                case 'rating':
                    aValue = a.rating;
                    bValue = b.rating;
                    break;
                case 'reviews':
                    aValue = a.reviews;
                    bValue = b.reviews;
                    break;
                case 'nombre':
                default:
                    aValue = a.nombre.toLowerCase();
                    bValue = b.nombre.toLowerCase();
                    break;
            }

            if (sortOrder === 'desc') {
                return bValue > aValue ? 1 : bValue < aValue ? -1 : 0;
            } else {
                return aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
            }
        });

        return sortedProducts;
    }, []);

    // ====================================================================================
    // FUNCIONES DE APLICACIÓN DE FILTROS
    // ====================================================================================

    /**
     * Aplica filtro de precio
     * @param {number} minPrice - Precio mínimo
     * @param {number} maxPrice - Precio máximo
     */
    const applyPriceFilter = useCallback((minPrice, maxPrice) => {
        if (minPrice > maxPrice) {
            console.error('❌ El precio mínimo no puede ser mayor al máximo');
            return;
        }

        setPriceRange({ min: minPrice, max: maxPrice });
        setIsPriceFilterActive(true);
        console.log(`✅ Filtro de precio aplicado: $${minPrice} - $${maxPrice}`);
    }, []);

    /**
     * Limpia filtro de precio
     */
    const clearPriceFilter = useCallback(() => {
        setPriceRange({ min: 0, max: 999999 });
        setIsPriceFilterActive(false);
        console.log('ℹ️ Filtro de precio limpiado');
    }, []);

    /**
     * Aplica búsqueda de productos
     * @param {string} term - Término de búsqueda
     */
    const applySearch = useCallback((term) => {
        setSearchTerm(term);
        console.log(`🔍 Búsqueda aplicada: "${term}"`);
    }, []);

    /**
     * Limpia búsqueda
     */
    const clearSearch = useCallback(() => {
        setSearchTerm('');
        console.log('ℹ️ Búsqueda limpiada');
    }, []);

    /**
     * Aplica ordenamiento
     * @param {string} sortBy - Criterio de ordenamiento
     * @param {string} sortOrder - Orden (asc/desc)
     */
    const applySort = useCallback((sortBy, sortOrder = 'asc') => {
        setSortBy(sortBy);
        setSortOrder(sortOrder);
        console.log(`📊 Ordenamiento aplicado: ${sortBy} (${sortOrder})`);
    }, []);

    /**
     * Limpia todos los filtros
     */
    const clearAllFilters = useCallback(() => {
        setSelectedCategory('todos');
        setPriceRange({ min: 0, max: 999999 });
        setSearchTerm('');
        setSortBy('nombre');
        setSortOrder('asc');
        setIsPriceFilterActive(false);
        console.log('ℹ️ Todos los filtros limpiados');
    }, []);

    // ====================================================================================
    // PRODUCTOS FILTRADOS (usando useMemo para optimización)
    // ====================================================================================

    const filteredProducts = useMemo(() => {
        let products = getAllProducts();

        // Filtrar por categoría
        if (selectedCategory !== 'todos') {
            products = getProductsByCategory(selectedCategory);
        }

        // Filtrar por precio
        if (isPriceFilterActive) {
            products = filterByPrice(products, priceRange.min, priceRange.max);
        }

        // Buscar productos
        if (searchTerm) {
            products = searchProducts(products, searchTerm);
        }

        // Ordenar productos
        products = sortProducts(products, sortBy, sortOrder);

        return products;
    }, [
        getAllProducts,
        selectedCategory,
        getProductsByCategory,
        isPriceFilterActive,
        priceRange,
        searchTerm,
        sortBy,
        sortOrder,
        filterByPrice,
        searchProducts,
        sortProducts
    ]);

    // ====================================================================================
    // FUNCIONES DE ESTADÍSTICAS
    // ====================================================================================

    /**
     * Obtiene estadísticas de productos
     * @returns {object} Estadísticas de productos
     */
    const getProductStats = useCallback(() => {
        const allProducts = getAllProducts();
        const filteredCount = filteredProducts.length;
        const totalCount = allProducts.length;

        const priceStats = allProducts.reduce((stats, product) => {
            if (product.precio < stats.min) stats.min = product.precio;
            if (product.precio > stats.max) stats.max = product.precio;
            stats.total += product.precio;
            return stats;
        }, { min: Infinity, max: 0, total: 0 });

        const averagePrice = totalCount > 0 ? priceStats.total / totalCount : 0;

        return {
            totalProducts: totalCount,
            filteredProducts: filteredCount,
            priceRange: {
                min: priceStats.min === Infinity ? 0 : priceStats.min,
                max: priceStats.max,
                average: Math.round(averagePrice)
            },
            categories: Object.keys(getAllCategories()).length
        };
    }, [getAllProducts, filteredProducts, getAllCategories]);

    /**
     * Obtiene el rango de precios de los productos filtrados
     * @returns {object} Rango de precios
     */
    const getFilteredPriceRange = useCallback(() => {
        if (filteredProducts.length === 0) {
            return { min: 0, max: 0 };
        }

        const prices = filteredProducts.map(product => product.precio);
        return {
            min: Math.min(...prices),
            max: Math.max(...prices)
        };
    }, [filteredProducts]);

    // ====================================================================================
    // EFECTOS
    // ====================================================================================

    // Inicializar productos y categorías
    useEffect(() => {
        if (productsDB) {
            setProducts(getAllProducts());
            setCategories(getAllCategories());
        }
    }, [productsDB, getAllProducts, getAllCategories]);

    // ====================================================================================
    // RETORNO DEL HOOK
    // ====================================================================================

    return {
        // Estado de productos
        products: filteredProducts,
        allProducts: products,
        categories,

        // Estado de filtros
        selectedCategory,
        priceRange,
        searchTerm,
        sortBy,
        sortOrder,
        isPriceFilterActive,

        // Funciones principales
        getAllProducts,
        getAllCategories,
        getProductById,
        getProductsByCategory,

        // Funciones de filtrado
        filterByPrice,
        searchProducts,
        sortProducts,

        // Funciones de aplicación de filtros
        setSelectedCategory,
        applyPriceFilter,
        clearPriceFilter,
        applySearch,
        clearSearch,
        applySort,
        clearAllFilters,

        // Funciones de estadísticas
        getProductStats,
        getFilteredPriceRange,

        // Funciones de utilidad
        getProductCount: () => filteredProducts.length,
        getTotalProductCount: () => products.length,
        hasActiveFilters: () => selectedCategory !== 'todos' || isPriceFilterActive || searchTerm !== '' || sortBy !== 'nombre'
    };
};

// ====================================================================================
// HOOKS ESPECIALIZADOS
// ====================================================================================

/**
 * Hook especializado para filtrado por categoría
 * @param {object} productsDB - Base de datos de productos
 * @returns {object} { categories, selectedCategory, setSelectedCategory, getProductsByCategory }
 */
export const useProductCategories = (productsDB) => {
    const { categories, selectedCategory, setSelectedCategory, getProductsByCategory } = useProducts(productsDB);
    
    return {
        categories,
        selectedCategory,
        setSelectedCategory,
        getProductsByCategory
    };
};

/**
 * Hook especializado para búsqueda de productos
 * @param {object} productsDB - Base de datos de productos
 * @returns {object} { searchTerm, applySearch, clearSearch, searchProducts }
 */
export const useProductSearch = (productsDB) => {
    const { searchTerm, applySearch, clearSearch, searchProducts, products } = useProducts(productsDB);
    
    return {
        searchTerm,
        applySearch,
        clearSearch,
        searchProducts,
        searchResults: products
    };
};

/**
 * Hook especializado para filtrado por precio
 * @param {object} productsDB - Base de datos de productos
 * @returns {object} { priceRange, applyPriceFilter, clearPriceFilter, filterByPrice }
 */
export const useProductPriceFilter = (productsDB) => {
    const { 
        priceRange, 
        isPriceFilterActive,
        applyPriceFilter, 
        clearPriceFilter, 
        filterByPrice,
        getFilteredPriceRange 
    } = useProducts(productsDB);
    
    return {
        priceRange,
        isPriceFilterActive,
        applyPriceFilter,
        clearPriceFilter,
        filterByPrice,
        getFilteredPriceRange
    };
};

/**
 * Hook especializado para ordenamiento de productos
 * @param {object} productsDB - Base de datos de productos
 * @returns {object} { sortBy, sortOrder, applySort, sortProducts }
 */
export const useProductSort = (productsDB) => {
    const { sortBy, sortOrder, applySort, sortProducts } = useProducts(productsDB);
    
    return {
        sortBy,
        sortOrder,
        applySort,
        sortProducts
    };
};

// ====================================================================================
// CONSTANTES
// ====================================================================================

export const PRODUCT_CONSTANTS = {
    SORT_OPTIONS: [
        { value: 'nombre', label: 'Nombre' },
        { value: 'precio', label: 'Precio' },
        { value: 'rating', label: 'Calificación' },
        { value: 'reviews', label: 'Reseñas' }
    ],
    SORT_ORDERS: [
        { value: 'asc', label: 'Ascendente' },
        { value: 'desc', label: 'Descendente' }
    ],
    DEFAULT_PRICE_RANGE: { min: 0, max: 999999 },
    DEFAULT_SORT: { by: 'nombre', order: 'asc' }
};

// ====================================================================================
// EXPORTACIONES POR DEFECTO
// ====================================================================================

export default {
    useProducts,
    useProductCategories,
    useProductSearch,
    useProductPriceFilter,
    useProductSort,
    PRODUCT_CONSTANTS
};
