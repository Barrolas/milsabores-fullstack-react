/**
 * @fileoverview Utilidades de validación para Mil Sabores
 * Contiene todas las funciones de validación extraídas de login.js y registro.js
 */

// ====================================================================================
// VALIDACIONES BÁSICAS
// ====================================================================================

/**
 * Valida el formato de un email usando regex
 * @param {string} email - Email a validar
 * @returns {boolean} true si es válido, false si no
 */
export function validateEmail(email) {
    if (!email || typeof email !== 'string') {
        return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
}

/**
 * Valida una contraseña según los criterios establecidos
 * @param {string} password - Contraseña a validar
 * @returns {object} { isValid: boolean, message: string }
 */
export function validatePassword(password) {
    if (!password || typeof password !== 'string') {
        return { isValid: false, message: 'La contraseña es obligatoria' };
    }
    
    const trimmedPassword = password.trim();
    
    if (trimmedPassword === '') {
        return { isValid: false, message: 'La contraseña es obligatoria' };
    }
    
    if (trimmedPassword.length < 8) {
        return { isValid: false, message: 'La contraseña debe tener al menos 8 caracteres' };
    }
    
    // Validar que contenga al menos una mayúscula, una minúscula y un número
    const passwordRegex = /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;
    if (!passwordRegex.test(trimmedPassword)) {
        return { 
            isValid: false, 
            message: 'La contraseña debe contener al menos una mayúscula, una minúscula y un número' 
        };
    }
    
    return { isValid: true, message: 'Contraseña válida' };
}

/**
 * Valida un nombre (nombre o apellido)
 * @param {string} name - Nombre a validar
 * @returns {object} { isValid: boolean, message: string }
 */
export function validateName(name) {
    if (!name || typeof name !== 'string') {
        return { isValid: false, message: 'El nombre es obligatorio' };
    }
    
    const trimmedName = name.trim();
    
    if (trimmedName === '') {
        return { isValid: false, message: 'El nombre es obligatorio' };
    }
    
    if (trimmedName.length < 2) {
        return { isValid: false, message: 'El nombre debe tener al menos 2 caracteres' };
    }
    
    // Validar que solo contenga letras (incluyendo acentos y ñ)
    const nameRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
    if (!nameRegex.test(trimmedName)) {
        return { isValid: false, message: 'El nombre solo puede contener letras' };
    }
    
    return { isValid: true, message: 'Nombre válido' };
}

/**
 * Valida una fecha de nacimiento y calcula la edad
 * @param {string} birthDate - Fecha de nacimiento en formato YYYY-MM-DD
 * @returns {object} { isValid: boolean, message: string, age: number }
 */
export function validateAge(birthDate) {
    if (!birthDate || typeof birthDate !== 'string') {
        return { isValid: false, message: 'La fecha de nacimiento es obligatoria', age: 0 };
    }
    
    if (birthDate.trim() === '') {
        return { isValid: false, message: 'La fecha de nacimiento es obligatoria', age: 0 };
    }
    
    const fecha = new Date(birthDate);
    const hoy = new Date();
    
    // Validar que la fecha sea válida
    if (isNaN(fecha.getTime())) {
        return { isValid: false, message: 'Ingresa una fecha válida', age: 0 };
    }
    
    // Calcular edad
    const edad = hoy.getFullYear() - fecha.getFullYear();
    const mesActual = hoy.getMonth();
    const mesNacimiento = fecha.getMonth();
    
    // Ajustar edad si aún no ha cumplido años este año
    const edadReal = (mesActual < mesNacimiento || 
                     (mesActual === mesNacimiento && hoy.getDate() < fecha.getDate())) 
                     ? edad - 1 : edad;
    
    if (edadReal < 18) {
        return { isValid: false, message: 'Debes ser mayor de 18 años', age: edadReal };
    }
    
    if (edadReal > 100) {
        return { isValid: false, message: 'Ingresa una fecha válida', age: edadReal };
    }
    
    return { isValid: true, message: 'Fecha válida', age: edadReal };
}

/**
 * Valida que dos contraseñas coincidan
 * @param {string} password - Contraseña original
 * @param {string} confirmPassword - Confirmación de contraseña
 * @returns {object} { isValid: boolean, message: string }
 */
export function validatePasswordMatch(password, confirmPassword) {
    if (!confirmPassword || typeof confirmPassword !== 'string') {
        return { isValid: false, message: 'Confirma tu contraseña' };
    }
    
    if (confirmPassword.trim() === '') {
        return { isValid: false, message: 'Confirma tu contraseña' };
    }
    
    if (password !== confirmPassword) {
        return { isValid: false, message: 'Las contraseñas no coinciden' };
    }
    
    return { isValid: true, message: 'Contraseñas coinciden' };
}

// ====================================================================================
// VALIDACIONES DE BENEFICIOS ESPECIALES
// ====================================================================================

/**
 * Verifica si un email pertenece a Duoc UC
 * @param {string} email - Email a verificar
 * @returns {boolean} true si es email de Duoc, false si no
 */
export function isDuocEmail(email) {
    if (!email || typeof email !== 'string') {
        return false;
    }
    
    return email.trim().toLowerCase().endsWith('@duoc.cl');
}

/**
 * Verifica si una edad es elegible para descuento por edad (50+ años)
 * @param {number} age - Edad a verificar
 * @returns {boolean} true si es elegible, false si no
 */
export function isEligibleForAgeDiscount(age) {
    if (typeof age !== 'number' || age < 0) {
        return false;
    }
    
    return age >= 50;
}

/**
 * Valida un código de descuento
 * @param {string} code - Código a validar
 * @returns {object} { isValid: boolean, message: string, discount: number }
 */
export function validateDiscountCode(code) {
    if (!code || typeof code !== 'string') {
        return { isValid: true, message: 'Código opcional', discount: 0 }; // Campo opcional
    }
    
    const trimmedCode = code.trim().toUpperCase();
    
    if (trimmedCode === '') {
        return { isValid: true, message: 'Código opcional', discount: 0 }; // Campo opcional
    }
    
    if (trimmedCode === 'FELICES50') {
        return { isValid: true, message: 'Código válido - 10% de descuento', discount: 10 };
    }
    
    return { isValid: false, message: 'Código inválido', discount: 0 };
}

// ====================================================================================
// VALIDACIONES COMPUESTAS
// ====================================================================================

/**
 * Valida un formulario de login completo
 * @param {object} formData - Datos del formulario { email, password }
 * @returns {object} { isValid: boolean, errors: object }
 */
export function validateLoginForm(formData) {
    const { email, password } = formData;
    const errors = {};
    let isValid = true;
    
    // Validar email
    if (!validateEmail(email)) {
        errors.email = 'Ingresa un email válido';
        isValid = false;
    }
    
    // Validar password (versión simplificada para login)
    if (!password || password.trim() === '') {
        errors.password = 'La contraseña es obligatoria';
        isValid = false;
    } else if (password.length < 6) {
        errors.password = 'La contraseña debe tener al menos 6 caracteres';
        isValid = false;
    }
    
    return { isValid, errors };
}

/**
 * Valida un formulario de registro completo
 * @param {object} formData - Datos del formulario { nombre, apellido, email, fechaNacimiento, password, confirmPassword, codigoDescuento }
 * @returns {object} { isValid: boolean, errors: object, benefits: object }
 */
export function validateRegisterForm(formData) {
    const { nombre, apellido, email, fechaNacimiento, password, confirmPassword, codigoDescuento } = formData;
    const errors = {};
    const benefits = {
        isDuocStudent: false,
        hasAgeDiscount: false,
        hasCodeDiscount: false,
        age: 0,
        discountPercentage: 0
    };
    
    let isValid = true;
    
    // Validar nombre
    const nombreValidation = validateName(nombre);
    if (!nombreValidation.isValid) {
        errors.nombre = nombreValidation.message;
        isValid = false;
    }
    
    // Validar apellido
    const apellidoValidation = validateName(apellido);
    if (!apellidoValidation.isValid) {
        errors.apellido = apellidoValidation.message;
        isValid = false;
    }
    
    // Validar email
    if (!validateEmail(email)) {
        errors.email = 'Ingresa un email válido';
        isValid = false;
    } else {
        // Verificar si es email de Duoc
        benefits.isDuocStudent = isDuocEmail(email);
    }
    
    // Validar fecha de nacimiento
    const ageValidation = validateAge(fechaNacimiento);
    if (!ageValidation.isValid) {
        errors.fechaNacimiento = ageValidation.message;
        isValid = false;
    } else {
        benefits.age = ageValidation.age;
        benefits.hasAgeDiscount = isEligibleForAgeDiscount(ageValidation.age);
    }
    
    // Validar password
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
        errors.password = passwordValidation.message;
        isValid = false;
    }
    
    // Validar confirmación de password
    const confirmPasswordValidation = validatePasswordMatch(password, confirmPassword);
    if (!confirmPasswordValidation.isValid) {
        errors.confirmPassword = confirmPasswordValidation.message;
        isValid = false;
    }
    
    // Validar código de descuento (opcional)
    const codeValidation = validateDiscountCode(codigoDescuento);
    if (!codeValidation.isValid) {
        errors.codigoDescuento = codeValidation.message;
        isValid = false;
    } else {
        benefits.hasCodeDiscount = codeValidation.discount > 0;
        benefits.discountPercentage = codeValidation.discount;
    }
    
    return { isValid, errors, benefits };
}

// ====================================================================================
// UTILIDADES ADICIONALES
// ====================================================================================

/**
 * Calcula el descuento total aplicable basado en los beneficios
 * @param {object} benefits - Objeto con los beneficios del usuario
 * @returns {number} Porcentaje de descuento total (máximo 50%)
 */
export function calculateTotalDiscount(benefits) {
    let totalDiscount = 0;
    
    if (benefits.hasAgeDiscount) {
        totalDiscount += 50; // 50% por edad
    }
    
    if (benefits.hasCodeDiscount) {
        totalDiscount += benefits.discountPercentage; // 10% por código
    }
    
    // Máximo 50% de descuento total
    return Math.min(totalDiscount, 50);
}

/**
 * Genera mensajes de beneficios para mostrar al usuario
 * @param {object} benefits - Objeto con los beneficios del usuario
 * @returns {array} Array de mensajes de beneficios
 */
export function generateBenefitMessages(benefits) {
    const messages = [];
    
    if (benefits.isDuocStudent) {
        messages.push('🎂 ¡Torta gratis en tu cumpleaños por ser estudiante Duoc!');
    }
    
    if (benefits.hasAgeDiscount) {
        messages.push('🎉 ¡50% de descuento por ser mayor de 50 años!');
    }
    
    if (benefits.hasCodeDiscount) {
        messages.push(`🎊 ¡${benefits.discountPercentage}% de descuento con código FELICES50!`);
    }
    
    return messages;
}

// ====================================================================================
// CONSTANTES DE VALIDACIÓN
// ====================================================================================

export const VALIDATION_RULES = {
    EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    NAME_REGEX: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
    PASSWORD_REGEX: /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    MIN_PASSWORD_LENGTH: 8,
    MIN_NAME_LENGTH: 2,
    MIN_AGE: 18,
    MAX_AGE: 100,
    AGE_DISCOUNT_THRESHOLD: 50,
    VALID_DISCOUNT_CODES: ['FELICES50'],
    MAX_DISCOUNT_PERCENTAGE: 50
};

export const VALIDATION_MESSAGES = {
    REQUIRED_FIELD: 'Este campo es obligatorio',
    INVALID_EMAIL: 'Ingresa un email válido',
    INVALID_PASSWORD: 'La contraseña debe tener al menos 8 caracteres con mayúscula, minúscula y número',
    INVALID_NAME: 'El nombre solo puede contener letras',
    INVALID_AGE: 'Debes ser mayor de 18 años',
    PASSWORDS_DONT_MATCH: 'Las contraseñas no coinciden',
    INVALID_DISCOUNT_CODE: 'Código inválido',
    DUOC_EMAIL_DETECTED: '¡Email de Duoc detectado! Torta gratis en cumpleaños',
    AGE_DISCOUNT_DETECTED: '¡Descuento por edad aplicado! 50% de descuento',
    CODE_DISCOUNT_DETECTED: '¡Código válido! 10% de descuento'
};

// ====================================================================================
// EXPORTACIONES POR DEFECTO
// ====================================================================================

export default {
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
    generateBenefitMessages,
    VALIDATION_RULES,
    VALIDATION_MESSAGES
};
