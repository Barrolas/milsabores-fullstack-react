/**
 * @fileoverview Hook personalizado para manejo seguro de localStorage
 * Permite guardar y leer datos del localStorage con manejo de errores
 */

import { useState, useEffect, useCallback } from 'react';

// ====================================================================================
// HOOK PRINCIPAL
// ====================================================================================

/**
 * Hook personalizado para manejo de localStorage
 * @param {string} key - Clave para almacenar en localStorage
 * @param {*} initialValue - Valor inicial si no existe en localStorage
 * @returns {array} [storedValue, setValue, removeValue, clearAll]
 */
export const useLocalStorage = (key, initialValue) => {
    // Estado para el valor almacenado
    const [storedValue, setStoredValue] = useState(() => {
        try {
            // Verificar si localStorage está disponible
            if (typeof window === 'undefined') {
                console.warn('localStorage no está disponible en este entorno');
                return initialValue;
            }

            // Intentar leer del localStorage
            const item = window.localStorage.getItem(key);
            
            if (item === null) {
                // Si no existe, usar valor inicial
                return initialValue;
            }
            
            // Parsear el JSON almacenado
            return JSON.parse(item);
        } catch (error) {
            console.error(`Error leyendo localStorage key "${key}":`, error);
            return initialValue;
        }
    });

    // Función para actualizar el valor
    const setValue = useCallback((value) => {
        try {
            // Verificar si localStorage está disponible
            if (typeof window === 'undefined') {
                console.warn('localStorage no está disponible en este entorno');
                return;
            }

            // Permitir que value sea una función (como setState)
            const valueToStore = value instanceof Function ? value(storedValue) : value;
            
            // Actualizar el estado
            setStoredValue(valueToStore);
            
            // Guardar en localStorage
            window.localStorage.setItem(key, JSON.stringify(valueToStore));
            
            // Disparar evento personalizado para notificar cambios
            window.dispatchEvent(new CustomEvent('localStorageChange', {
                detail: { key, value: valueToStore }
            }));
            
        } catch (error) {
            console.error(`Error guardando en localStorage key "${key}":`, error);
        }
    }, [key, storedValue]);

    // Función para remover un valor específico
    const removeValue = useCallback(() => {
        try {
            // Verificar si localStorage está disponible
            if (typeof window === 'undefined') {
                console.warn('localStorage no está disponible en este entorno');
                return;
            }

            // Remover del localStorage
            window.localStorage.removeItem(key);
            
            // Resetear al valor inicial
            setStoredValue(initialValue);
            
            // Disparar evento personalizado
            window.dispatchEvent(new CustomEvent('localStorageChange', {
                detail: { key, value: null, removed: true }
            }));
            
        } catch (error) {
            console.error(`Error removiendo localStorage key "${key}":`, error);
        }
    }, [key, initialValue]);

    // Función para limpiar todo el localStorage
    const clearAll = useCallback(() => {
        try {
            // Verificar si localStorage está disponible
            if (typeof window === 'undefined') {
                console.warn('localStorage no está disponible en este entorno');
                return;
            }

            // Limpiar todo el localStorage
            window.localStorage.clear();
            
            // Resetear al valor inicial
            setStoredValue(initialValue);
            
            // Disparar evento personalizado
            window.dispatchEvent(new CustomEvent('localStorageChange', {
                detail: { key: 'all', value: null, cleared: true }
            }));
            
        } catch (error) {
            console.error('Error limpiando localStorage:', error);
        }
    }, [initialValue]);

    // Sincronizar con cambios en localStorage de otras pestañas
    useEffect(() => {
        const handleStorageChange = (e) => {
            if (e.key === key && e.storageArea === localStorage) {
                try {
                    const newValue = e.newValue ? JSON.parse(e.newValue) : initialValue;
                    setStoredValue(newValue);
                } catch (error) {
                    console.error(`Error parseando localStorage key "${key}":`, error);
                    setStoredValue(initialValue);
                }
            }
        };

        const handleCustomStorageChange = (e) => {
            if (e.detail && e.detail.key === key) {
                setStoredValue(e.detail.value || initialValue);
            }
        };

        // Escuchar cambios de localStorage
        window.addEventListener('storage', handleStorageChange);
        window.addEventListener('localStorageChange', handleCustomStorageChange);

        // Cleanup
        return () => {
            window.removeEventListener('storage', handleStorageChange);
            window.removeEventListener('localStorageChange', handleCustomStorageChange);
        };
    }, [key, initialValue]);

    return [storedValue, setValue, removeValue, clearAll];
};

// ====================================================================================
// HOOKS ESPECIALIZADOS
// ====================================================================================

/**
 * Hook especializado para el carrito de compras
 * @param {string} key - Clave del carrito (default: 'cart')
 * @returns {array} [cart, setCart, addToCart, removeFromCart, clearCart]
 */
export const useCartStorage = (key = 'cart') => {
    const [cart, setCart, removeCart, clearAll] = useLocalStorage(key, []);

    const addToCart = useCallback((product, quantity = 1) => {
        setCart(currentCart => {
            const existingItem = currentCart.find(item => item.id === product.id);
            
            if (existingItem) {
                // Si ya existe, actualizar cantidad
                return currentCart.map(item =>
                    item.id === product.id
                        ? { ...item, quantity: item.quantity + quantity }
                        : item
                );
            } else {
                // Si no existe, agregar nuevo item
                return [...currentCart, { ...product, quantity }];
            }
        });
    }, [setCart]);

    const removeFromCart = useCallback((productId) => {
        setCart(currentCart => currentCart.filter(item => item.id !== productId));
    }, [setCart]);

    const updateQuantity = useCallback((productId, quantity) => {
        if (quantity <= 0) {
            removeFromCart(productId);
            return;
        }

        setCart(currentCart =>
            currentCart.map(item =>
                item.id === productId
                    ? { ...item, quantity }
                    : item
            )
        );
    }, [setCart, removeFromCart]);

    const clearCart = useCallback(() => {
        removeCart();
    }, [removeCart]);

    const getCartTotal = useCallback(() => {
        return cart.reduce((total, item) => total + (item.precio * item.quantity), 0);
    }, [cart]);

    const getCartItemCount = useCallback(() => {
        return cart.reduce((total, item) => total + item.quantity, 0);
    }, [cart]);

    return [
        cart,
        setCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getCartTotal,
        getCartItemCount
    ];
};

/**
 * Hook especializado para datos de usuario
 * @param {string} key - Clave del usuario (default: 'user')
 * @returns {array} [user, setUser, removeUser, isLoggedIn]
 */
export const useUserStorage = (key = 'user') => {
    const [user, setUser, removeUser, clearAll] = useLocalStorage(key, null);

    const isLoggedIn = useCallback(() => {
        return user !== null && user !== undefined;
    }, [user]);

    const login = useCallback((userData) => {
        setUser(userData);
    }, [setUser]);

    const logout = useCallback(() => {
        removeUser();
    }, [removeUser]);

    return [user, setUser, removeUser, login, logout, isLoggedIn];
};

/**
 * Hook especializado para preferencias de usuario
 * @param {string} key - Clave de preferencias (default: 'preferences')
 * @returns {array} [preferences, setPreferences, updatePreference, resetPreferences]
 */
export const usePreferencesStorage = (key = 'preferences') => {
    const defaultPreferences = {
        theme: 'light',
        language: 'es',
        currency: 'CLP',
        notifications: true,
        autoSave: true
    };

    const [preferences, setPreferences, removePreferences, clearAll] = useLocalStorage(key, defaultPreferences);

    const updatePreference = useCallback((preferenceKey, value) => {
        setPreferences(currentPreferences => ({
            ...currentPreferences,
            [preferenceKey]: value
        }));
    }, [setPreferences]);

    const resetPreferences = useCallback(() => {
        setPreferences(defaultPreferences);
    }, [setPreferences]);

    return [preferences, setPreferences, updatePreference, resetPreferences];
};

// ====================================================================================
// UTILIDADES DE LOCALSTORAGE
// ====================================================================================

/**
 * Verifica si localStorage está disponible
 * @returns {boolean} true si está disponible, false si no
 */
export const isLocalStorageAvailable = () => {
    try {
        if (typeof window === 'undefined') {
            return false;
        }
        
        const testKey = '__localStorage_test__';
        window.localStorage.setItem(testKey, 'test');
        window.localStorage.removeItem(testKey);
        return true;
    } catch (error) {
        console.error('localStorage no está disponible:', error);
        return false;
    }
};

/**
 * Obtiene el tamaño usado del localStorage
 * @returns {number} Tamaño en bytes
 */
export const getLocalStorageSize = () => {
    try {
        if (typeof window === 'undefined') {
            return 0;
        }
        
        let total = 0;
        for (let key in window.localStorage) {
            if (window.localStorage.hasOwnProperty(key)) {
                total += window.localStorage[key].length + key.length;
            }
        }
        return total;
    } catch (error) {
        console.error('Error calculando tamaño de localStorage:', error);
        return 0;
    }
};

/**
 * Limpia localStorage si está cerca del límite
 * @param {number} threshold - Umbral en bytes (default: 4MB)
 */
export const cleanLocalStorageIfNeeded = (threshold = 4 * 1024 * 1024) => {
    try {
        const currentSize = getLocalStorageSize();
        
        if (currentSize > threshold) {
            console.warn('localStorage cerca del límite, limpiando datos antiguos...');
            
            // Limpiar datos antiguos (ejemplo: limpiar carritos de más de 30 días)
            const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
            
            for (let key in window.localStorage) {
                if (window.localStorage.hasOwnProperty(key)) {
                    try {
                        const data = JSON.parse(window.localStorage[key]);
                        if (data.timestamp && data.timestamp < thirtyDaysAgo) {
                            window.localStorage.removeItem(key);
                        }
                    } catch (error) {
                        // Si no se puede parsear, no es un objeto con timestamp
                        continue;
                    }
                }
            }
        }
    } catch (error) {
        console.error('Error limpiando localStorage:', error);
    }
};

// ====================================================================================
// CONSTANTES
// ====================================================================================

export const LOCALSTORAGE_KEYS = {
    CART: 'mil_sabores_cart',
    USER: 'mil_sabores_user',
    PREFERENCES: 'mil_sabores_preferences',
    PRODUCTS: 'mil_sabores_products',
    FILTERS: 'mil_sabores_filters',
    RECENT_SEARCHES: 'mil_sabores_recent_searches'
};

export const LOCALSTORAGE_LIMITS = {
    MAX_SIZE: 5 * 1024 * 1024, // 5MB
    WARNING_SIZE: 4 * 1024 * 1024, // 4MB
    CLEANUP_THRESHOLD: 3 * 1024 * 1024 // 3MB
};

// ====================================================================================
// EXPORTACIONES POR DEFECTO
// ====================================================================================

export default {
    useLocalStorage,
    useCartStorage,
    useUserStorage,
    usePreferencesStorage,
    isLocalStorageAvailable,
    getLocalStorageSize,
    cleanLocalStorageIfNeeded,
    LOCALSTORAGE_KEYS,
    LOCALSTORAGE_LIMITS
};