/**
 * @fileoverview Hook personalizado para manejo de autenticación
 * Migrado desde js/login.js y js/registro.js con funcionalidades completas
 */

import { useState, useEffect, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { 
    validateEmail, 
    validatePassword, 
    validateName, 
    validateAge, 
    validatePasswordMatch,
    isDuocEmail,
    isEligibleForAgeDiscount,
    validateDiscountCode,
    validateLoginForm,
    validateRegisterForm,
    calculateTotalDiscount,
    generateBenefitMessages
} from '../utils/validators';

// ====================================================================================
// HOOK PRINCIPAL
// ====================================================================================

/**
 * Hook para manejo de autenticación con login, registro y validaciones
 * @returns {object} Objeto con todas las funciones y estado de autenticación
 */
export const useAuth = () => {
    // Estado de autenticación usando localStorage
    const [user, setUser, removeUser, clearAll] = useLocalStorage('milSaboresUser', null);
    
    // Estado para formularios
    const [loginForm, setLoginForm] = useState({
        email: '',
        password: ''
    });
    
    const [registerForm, setRegisterForm] = useState({
        nombre: '',
        apellido: '',
        email: '',
        fechaNacimiento: '',
        password: '',
        confirmPassword: '',
        codigoDescuento: ''
    });
    
    // Estado para validaciones
    const [loginErrors, setLoginErrors] = useState({});
    const [registerErrors, setRegisterErrors] = useState({});
    
    // Estado para beneficios
    const [benefits, setBenefits] = useState({
        isDuocStudent: false,
        hasAgeDiscount: false,
        hasCodeDiscount: false,
        age: 0,
        discountPercentage: 0,
        totalDiscount: 0,
        messages: []
    });
    
    // Estado para loading
    const [isLoading, setIsLoading] = useState(false);
    
    // Estado para mensajes
    const [message, setMessage] = useState({
        type: '', // 'success', 'error', 'warning', 'info'
        text: '',
        show: false
    });

    // ====================================================================================
    // FUNCIONES DE VALIDACIÓN
    // ====================================================================================

    /**
     * Valida el formulario de login
     * @param {object} formData - Datos del formulario { email, password }
     * @returns {object} { isValid: boolean, errors: object }
     */
    const validateLoginFormData = useCallback((formData) => {
        return validateLoginForm(formData);
    }, []);

    /**
     * Valida el formulario de registro
     * @param {object} formData - Datos del formulario completo
     * @returns {object} { isValid: boolean, errors: object, benefits: object }
     */
    const validateRegisterFormData = useCallback((formData) => {
        return validateRegisterForm(formData);
    }, []);

    /**
     * Valida un campo específico
     * @param {string} field - Nombre del campo
     * @param {string} value - Valor del campo
     * @param {object} additionalData - Datos adicionales para validación
     * @returns {object} { isValid: boolean, message: string }
     */
    const validateField = useCallback((field, value, additionalData = {}) => {
        switch (field) {
            case 'email':
                return { isValid: validateEmail(value), message: validateEmail(value) ? 'Email válido' : 'Email inválido' };
            
            case 'password':
                const passwordValidation = validatePassword(value);
                return { isValid: passwordValidation.isValid, message: passwordValidation.message };
            
            case 'nombre':
            case 'apellido':
                const nameValidation = validateName(value);
                return { isValid: nameValidation.isValid, message: nameValidation.message };
            
            case 'fechaNacimiento':
                const ageValidation = validateAge(value);
                return { isValid: ageValidation.isValid, message: ageValidation.message };
            
            case 'confirmPassword':
                const confirmValidation = validatePasswordMatch(additionalData.password, value);
                return { isValid: confirmValidation.isValid, message: confirmValidation.message };
            
            case 'codigoDescuento':
                const codeValidation = validateDiscountCode(value);
                return { isValid: codeValidation.isValid, message: codeValidation.message };
            
            default:
                return { isValid: true, message: 'Campo válido' };
        }
    }, []);

    // ====================================================================================
    // FUNCIONES DE BENEFICIOS
    // ====================================================================================

    /**
     * Verifica y detecta beneficios del usuario
     * @param {object} userData - Datos del usuario
     * @returns {object} Objeto con beneficios detectados
     */
    const checkBenefits = useCallback((userData) => {
        const detectedBenefits = {
            isDuocStudent: false,
            hasAgeDiscount: false,
            hasCodeDiscount: false,
            age: 0,
            discountPercentage: 0,
            totalDiscount: 0,
            messages: []
        };

        // Verificar email de Duoc
        if (userData.email && isDuocEmail(userData.email)) {
            detectedBenefits.isDuocStudent = true;
        }

        // Verificar descuento por edad
        if (userData.fechaNacimiento) {
            const ageValidation = validateAge(userData.fechaNacimiento);
            if (ageValidation.isValid) {
                detectedBenefits.age = ageValidation.age;
                if (isEligibleForAgeDiscount(ageValidation.age)) {
                    detectedBenefits.hasAgeDiscount = true;
                }
            }
        }

        // Verificar código de descuento
        if (userData.codigoDescuento) {
            const codeValidation = validateDiscountCode(userData.codigoDescuento);
            if (codeValidation.isValid && codeValidation.discount > 0) {
                detectedBenefits.hasCodeDiscount = true;
                detectedBenefits.discountPercentage = codeValidation.discount;
            }
        }

        // Calcular descuento total
        detectedBenefits.totalDiscount = calculateTotalDiscount(detectedBenefits);

        // Generar mensajes de beneficios
        detectedBenefits.messages = generateBenefitMessages(detectedBenefits);

        return detectedBenefits;
    }, []);

    /**
     * Muestra mensajes de beneficios
     * @param {object} benefits - Beneficios detectados
     */
    const showBenefits = useCallback((benefits) => {
        if (benefits.messages.length > 0) {
            setMessage({
                type: 'success',
                text: benefits.messages.join('\n'),
                show: true
            });
            
            // Auto-hide después de 5 segundos
            setTimeout(() => {
                setMessage(prev => ({ ...prev, show: false }));
            }, 5000);
        }
    }, []);

    // ====================================================================================
    // FUNCIONES DE AUTENTICACIÓN
    // ====================================================================================

    /**
     * Procesa el login del usuario
     * @param {object} credentials - Credenciales { email, password }
     * @returns {Promise<object>} Resultado del login
     */
    const login = useCallback(async (credentials) => {
        setIsLoading(true);
        setMessage({ type: '', text: '', show: false });

        try {
            // Validar formulario
            const validation = validateLoginFormData(credentials);
            setLoginErrors(validation.errors);

            if (!validation.isValid) {
                setMessage({
                    type: 'error',
                    text: 'Por favor corrige los errores en el formulario',
                    show: true
                });
                return { success: false, errors: validation.errors };
            }

            // Simular login (en un proyecto real, aquí harías la llamada a la API)
            await new Promise(resolve => setTimeout(resolve, 1000)); // Simular delay

            // Crear objeto de usuario simulado
            const userData = {
                id: Date.now().toString(),
                email: credentials.email,
                loginTime: new Date().toISOString(),
                isLoggedIn: true
            };

            // Guardar usuario en localStorage
            setUser(userData);

            setMessage({
                type: 'success',
                text: '¡Login exitoso! Bienvenido a Mil Sabores',
                show: true
            });

            console.log('✅ Login exitoso:', userData.email);
            return { success: true, user: userData };

        } catch (error) {
            console.error('❌ Error en login:', error);
            setMessage({
                type: 'error',
                text: 'Error al iniciar sesión. Intenta nuevamente.',
                show: true
            });
            return { success: false, error: error.message };
        } finally {
            setIsLoading(false);
        }
    }, [validateLoginFormData, setUser]);

    /**
     * Procesa el registro del usuario
     * @param {object} userData - Datos del usuario
     * @returns {Promise<object>} Resultado del registro
     */
    const register = useCallback(async (userData) => {
        setIsLoading(true);
        setMessage({ type: '', text: '', show: false });

        try {
            // Validar formulario
            const validation = validateRegisterFormData(userData);
            setRegisterErrors(validation.errors);

            if (!validation.isValid) {
                setMessage({
                    type: 'error',
                    text: 'Por favor corrige los errores en el formulario',
                    show: true
                });
                return { success: false, errors: validation.errors };
            }

            // Verificar beneficios
            const detectedBenefits = checkBenefits(userData);
            setBenefits(detectedBenefits);

            // Simular registro (en un proyecto real, aquí harías la llamada a la API)
            await new Promise(resolve => setTimeout(resolve, 1000)); // Simular delay

            // Crear objeto de usuario completo
            const newUser = {
                id: Date.now().toString(),
                nombre: userData.nombre,
                apellido: userData.apellido,
                email: userData.email,
                fechaNacimiento: userData.fechaNacimiento,
                codigoDescuento: userData.codigoDescuento,
                benefits: detectedBenefits,
                registerTime: new Date().toISOString(),
                isLoggedIn: false
            };

            // Guardar usuario en localStorage
            setUser(newUser);

            // Mostrar beneficios si los hay
            showBenefits(detectedBenefits);

            setMessage({
                type: 'success',
                text: '¡Registro exitoso! Tu cuenta ha sido creada correctamente.',
                show: true
            });

            console.log('✅ Registro exitoso:', newUser.email);
            return { success: true, user: newUser, benefits: detectedBenefits };

        } catch (error) {
            console.error('❌ Error en registro:', error);
            setMessage({
                type: 'error',
                text: 'Error al registrar usuario. Intenta nuevamente.',
                show: true
            });
            return { success: false, error: error.message };
        } finally {
            setIsLoading(false);
        }
    }, [validateRegisterFormData, checkBenefits, showBenefits, setUser]);

    /**
     * Cierra la sesión del usuario
     */
    const logout = useCallback(() => {
        try {
            // Remover usuario del localStorage
            removeUser();
            
            // Limpiar estado
            setLoginForm({ email: '', password: '' });
            setRegisterForm({
                nombre: '',
                apellido: '',
                email: '',
                fechaNacimiento: '',
                password: '',
                confirmPassword: '',
                codigoDescuento: ''
            });
            setLoginErrors({});
            setRegisterErrors({});
            setBenefits({
                isDuocStudent: false,
                hasAgeDiscount: false,
                hasCodeDiscount: false,
                age: 0,
                discountPercentage: 0,
                totalDiscount: 0,
                messages: []
            });
            setMessage({ type: '', text: '', show: false });

            console.log('✅ Logout exitoso');
            return { success: true };

        } catch (error) {
            console.error('❌ Error en logout:', error);
            return { success: false, error: error.message };
        }
    }, [removeUser]);

    // ====================================================================================
    // FUNCIONES DE UTILIDAD
    // ====================================================================================

    /**
     * Verifica si el usuario está logueado
     * @returns {boolean} true si está logueado, false si no
     */
    const isLoggedIn = useCallback(() => {
        return user !== null && user !== undefined && user.isLoggedIn === true;
    }, [user]);

    /**
     * Obtiene información del usuario actual
     * @returns {object|null} Información del usuario o null
     */
    const getCurrentUser = useCallback(() => {
        return user;
    }, [user]);

    /**
     * Actualiza información del usuario
     * @param {object} updates - Actualizaciones a aplicar
     */
    const updateUser = useCallback((updates) => {
        if (user) {
            const updatedUser = { ...user, ...updates };
            setUser(updatedUser);
            console.log('✅ Usuario actualizado');
        }
    }, [user, setUser]);

    /**
     * Limpia mensajes
     */
    const clearMessage = useCallback(() => {
        setMessage({ type: '', text: '', show: false });
    }, []);

    /**
     * Limpia errores de formularios
     */
    const clearErrors = useCallback(() => {
        setLoginErrors({});
        setRegisterErrors({});
    }, []);

    /**
     * Actualiza el formulario de login
     * @param {object} updates - Actualizaciones del formulario
     */
    const updateLoginForm = useCallback((updates) => {
        setLoginForm(prev => ({ ...prev, ...updates }));
    }, []);

    /**
     * Actualiza el formulario de registro
     * @param {object} updates - Actualizaciones del formulario
     */
    const updateRegisterForm = useCallback((updates) => {
        setRegisterForm(prev => ({ ...prev, ...updates }));
    }, []);

    // ====================================================================================
    // EFECTOS
    // ====================================================================================

    // Limpiar mensaje después de un tiempo
    useEffect(() => {
        if (message.show) {
            const timer = setTimeout(() => {
                setMessage(prev => ({ ...prev, show: false }));
            }, 5000);
            
            return () => clearTimeout(timer);
        }
    }, [message.show]);

    // ====================================================================================
    // RETORNO DEL HOOK
    // ====================================================================================

    return {
        // Estado de autenticación
        user,
        isLoggedIn: isLoggedIn(),
        isLoading,

        // Estado de formularios
        loginForm,
        registerForm,
        loginErrors,
        registerErrors,

        // Estado de beneficios
        benefits,

        // Estado de mensajes
        message,

        // Funciones de autenticación
        login,
        register,
        logout,

        // Funciones de validación
        validateLoginFormData,
        validateRegisterFormData,
        validateField,

        // Funciones de beneficios
        checkBenefits,
        showBenefits,

        // Funciones de utilidad
        getCurrentUser,
        updateUser,
        clearMessage,
        clearErrors,
        updateLoginForm,
        updateRegisterForm
    };
};

// ====================================================================================
// HOOKS ESPECIALIZADOS
// ====================================================================================

/**
 * Hook especializado para el formulario de login
 * @returns {object} { loginForm, loginErrors, updateLoginForm, validateLoginFormData, login }
 */
export const useLoginForm = () => {
    const { 
        loginForm, 
        loginErrors, 
        updateLoginForm, 
        validateLoginFormData, 
        login 
    } = useAuth();
    
    return {
        loginForm,
        loginErrors,
        updateLoginForm,
        validateLoginFormData,
        login
    };
};

/**
 * Hook especializado para el formulario de registro
 * @returns {object} { registerForm, registerErrors, updateRegisterForm, validateRegisterFormData, register, benefits }
 */
export const useRegisterForm = () => {
    const { 
        registerForm, 
        registerErrors, 
        updateRegisterForm, 
        validateRegisterFormData, 
        register,
        benefits,
        checkBenefits
    } = useAuth();
    
    return {
        registerForm,
        registerErrors,
        updateRegisterForm,
        validateRegisterFormData,
        register,
        benefits,
        checkBenefits
    };
};

/**
 * Hook especializado para el estado de autenticación
 * @returns {object} { user, isLoggedIn, logout, getCurrentUser }
 */
export const useAuthState = () => {
    const { user, isLoggedIn, logout, getCurrentUser } = useAuth();
    
    return {
        user,
        isLoggedIn,
        logout,
        getCurrentUser
    };
};

// ====================================================================================
// CONSTANTES
// ====================================================================================

export const AUTH_CONSTANTS = {
    STORAGE_KEY: 'milSaboresUser',
    BENEFIT_TYPES: {
        DUOC_STUDENT: 'isDuocStudent',
        AGE_DISCOUNT: 'hasAgeDiscount',
        CODE_DISCOUNT: 'hasCodeDiscount'
    },
    MESSAGE_TYPES: {
        SUCCESS: 'success',
        ERROR: 'error',
        WARNING: 'warning',
        INFO: 'info'
    }
};

// ====================================================================================
// EXPORTACIONES POR DEFECTO
// ====================================================================================

export default {
    useAuth,
    useLoginForm,
    useRegisterForm,
    useAuthState,
    AUTH_CONSTANTS
};
