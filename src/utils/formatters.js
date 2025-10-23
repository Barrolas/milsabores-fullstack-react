/**
 * @fileoverview Utilidades de formateo para Mil Sabores
 * Contiene funciones para formatear precios, fechas, ratings y otros datos
 */

// ====================================================================================
// FORMATEO DE PRECIOS
// ====================================================================================

/**
 * Formatea un precio en formato chileno con símbolo de peso
 * @param {number} price - Precio a formatear
 * @returns {string} Precio formateado (ej: "$15.990")
 */
export const formatPrice = (price) => {
    if (typeof price !== 'number' || isNaN(price) || price < 0) {
        return '$0';
    }
    
    // Formatear con separadores de miles en formato chileno
    return `$${price.toLocaleString('es-CL')}`;
};

/**
 * Formatea un precio sin símbolo de peso (solo números)
 * @param {number} price - Precio a formatear
 * @returns {string} Precio formateado sin símbolo (ej: "15.990")
 */
export const formatPriceNumber = (price) => {
    if (typeof price !== 'number' || isNaN(price) || price < 0) {
        return '0';
    }
    
    return price.toLocaleString('es-CL');
};

/**
 * Formatea un precio con descuento aplicado
 * @param {number} originalPrice - Precio original
 * @param {number} discountPercentage - Porcentaje de descuento (0-100)
 * @returns {object} { original: string, discount: string, final: string, savings: string }
 */
export const formatPriceWithDiscount = (originalPrice, discountPercentage) => {
    if (typeof originalPrice !== 'number' || isNaN(originalPrice) || originalPrice < 0) {
        return {
            original: '$0',
            discount: '$0',
            final: '$0',
            savings: '$0'
        };
    }
    
    if (typeof discountPercentage !== 'number' || isNaN(discountPercentage) || discountPercentage < 0 || discountPercentage > 100) {
        return {
            original: formatPrice(originalPrice),
            discount: '$0',
            final: formatPrice(originalPrice),
            savings: '$0'
        };
    }
    
    const discountAmount = Math.round((originalPrice * discountPercentage) / 100);
    const finalPrice = originalPrice - discountAmount;
    
    return {
        original: formatPrice(originalPrice),
        discount: formatPrice(discountAmount),
        final: formatPrice(finalPrice),
        savings: formatPrice(discountAmount)
    };
};

// ====================================================================================
// FORMATEO DE FECHAS
// ====================================================================================

/**
 * Formatea una fecha en formato chileno (DD/MM/YYYY)
 * @param {string|Date} date - Fecha a formatear
 * @returns {string} Fecha formateada (ej: "15/01/2025")
 */
export const formatDate = (date) => {
    if (!date) {
        return '';
    }
    
    try {
        const dateObj = new Date(date);
        
        if (isNaN(dateObj.getTime())) {
            return '';
        }
        
        return dateObj.toLocaleDateString('es-CL');
    } catch (error) {
        console.error('Error formateando fecha:', error);
        return '';
    }
};

/**
 * Formatea una fecha en formato largo chileno
 * @param {string|Date} date - Fecha a formatear
 * @returns {string} Fecha formateada (ej: "15 de enero de 2025")
 */
export const formatDateLong = (date) => {
    if (!date) {
        return '';
    }
    
    try {
        const dateObj = new Date(date);
        
        if (isNaN(dateObj.getTime())) {
            return '';
        }
        
        const options = {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };
        
        return dateObj.toLocaleDateString('es-CL', options);
    } catch (error) {
        console.error('Error formateando fecha larga:', error);
        return '';
    }
};

/**
 * Formatea una fecha en formato de tiempo relativo
 * @param {string|Date} date - Fecha a formatear
 * @returns {string} Tiempo relativo (ej: "hace 2 días", "hoy", "mañana")
 */
export const formatRelativeDate = (date) => {
    if (!date) {
        return '';
    }
    
    try {
        const dateObj = new Date(date);
        const now = new Date();
        
        if (isNaN(dateObj.getTime())) {
            return '';
        }
        
        const diffTime = dateObj.getTime() - now.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) {
            return 'hoy';
        } else if (diffDays === 1) {
            return 'mañana';
        } else if (diffDays === -1) {
            return 'ayer';
        } else if (diffDays > 1) {
            return `en ${diffDays} días`;
        } else {
            return `hace ${Math.abs(diffDays)} días`;
        }
    } catch (error) {
        console.error('Error formateando fecha relativa:', error);
        return '';
    }
};

// ====================================================================================
// FORMATEO DE RATINGS Y ESTRELLAS
// ====================================================================================

/**
 * Formatea un rating en estrellas
 * @param {number} rating - Rating a formatear (0-5)
 * @returns {object} { fullStars: number, halfStars: number, emptyStars: number, displayText: string }
 */
export const formatRating = (rating) => {
    if (typeof rating !== 'number' || isNaN(rating) || rating < 0 || rating > 5) {
        return {
            fullStars: 0,
            halfStars: 0,
            emptyStars: 5,
            displayText: 'Sin calificar'
        };
    }
    
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const halfStars = hasHalfStar ? 1 : 0;
    const emptyStars = 5 - fullStars - halfStars;
    
    const displayText = `${rating.toFixed(1)}/5`;
    
    return {
        fullStars,
        halfStars,
        emptyStars,
        displayText
    };
};

/**
 * Genera HTML para mostrar estrellas de rating
 * @param {number} rating - Rating a formatear (0-5)
 * @returns {string} HTML con estrellas
 */
export const formatRatingStars = (rating) => {
    const ratingData = formatRating(rating);
    let starsHtml = '';
    
    // Estrellas llenas
    for (let i = 0; i < ratingData.fullStars; i++) {
        starsHtml += '<i class="fas fa-star text-warning"></i>';
    }
    
    // Media estrella
    if (ratingData.halfStars > 0) {
        starsHtml += '<i class="fas fa-star-half-alt text-warning"></i>';
    }
    
    // Estrellas vacías
    for (let i = 0; i < ratingData.emptyStars; i++) {
        starsHtml += '<i class="far fa-star text-muted"></i>';
    }
    
    return starsHtml;
};

// ====================================================================================
// FORMATEO DE CANTIDADES Y NÚMEROS
// ====================================================================================

/**
 * Formatea una cantidad con separadores de miles
 * @param {number} quantity - Cantidad a formatear
 * @returns {string} Cantidad formateada (ej: "1.250")
 */
export const formatQuantity = (quantity) => {
    if (typeof quantity !== 'number' || isNaN(quantity) || quantity < 0) {
        return '0';
    }
    
    return quantity.toLocaleString('es-CL');
};

/**
 * Formatea un porcentaje
 * @param {number} percentage - Porcentaje a formatear
 * @param {number} decimals - Número de decimales (default: 0)
 * @returns {string} Porcentaje formateado (ej: "15%")
 */
export const formatPercentage = (percentage, decimals = 0) => {
    if (typeof percentage !== 'number' || isNaN(percentage)) {
        return '0%';
    }
    
    return `${percentage.toFixed(decimals)}%`;
};

// ====================================================================================
// FORMATEO DE TEXTO
// ====================================================================================

/**
 * Formatea texto con capitalización apropiada
 * @param {string} text - Texto a formatear
 * @returns {string} Texto capitalizado
 */
export const formatText = (text) => {
    if (!text || typeof text !== 'string') {
        return '';
    }
    
    return text.trim()
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
};

/**
 * Trunca texto a una longitud específica
 * @param {string} text - Texto a truncar
 * @param {number} maxLength - Longitud máxima
 * @param {string} suffix - Sufijo a agregar (default: "...")
 * @returns {string} Texto truncado
 */
export const formatTruncatedText = (text, maxLength, suffix = '...') => {
    if (!text || typeof text !== 'string') {
        return '';
    }
    
    if (text.length <= maxLength) {
        return text;
    }
    
    return text.substring(0, maxLength) + suffix;
};

// ====================================================================================
// FORMATEO DE CÓDIGOS Y IDENTIFICADORES
// ====================================================================================

/**
 * Formatea un código de descuento
 * @param {string} code - Código a formatear
 * @returns {string} Código formateado en mayúsculas
 */
export const formatDiscountCode = (code) => {
    if (!code || typeof code !== 'string') {
        return '';
    }
    
    return code.trim().toUpperCase();
};

/**
 * Formatea un ID de producto
 * @param {string} id - ID a formatear
 * @returns {string} ID formateado
 */
export const formatProductId = (id) => {
    if (!id || typeof id !== 'string') {
        return '';
    }
    
    return id.trim().toUpperCase();
};

// ====================================================================================
// FORMATEO DE TIEMPO
// ====================================================================================

/**
 * Formatea tiempo en formato legible
 * @param {number} minutes - Minutos a formatear
 * @returns {string} Tiempo formateado (ej: "2h 30min", "45min")
 */
export const formatTime = (minutes) => {
    if (typeof minutes !== 'number' || isNaN(minutes) || minutes < 0) {
        return '0min';
    }
    
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    
    if (hours > 0 && remainingMinutes > 0) {
        return `${hours}h ${remainingMinutes}min`;
    } else if (hours > 0) {
        return `${hours}h`;
    } else {
        return `${remainingMinutes}min`;
    }
};

// ====================================================================================
// FORMATEO DE TAMAÑOS
// ====================================================================================

/**
 * Formatea tamaño de archivo en formato legible
 * @param {number} bytes - Bytes a formatear
 * @returns {string} Tamaño formateado (ej: "1.5 MB", "250 KB")
 */
export const formatFileSize = (bytes) => {
    if (typeof bytes !== 'number' || isNaN(bytes) || bytes < 0) {
        return '0 B';
    }
    
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = bytes;
    let unitIndex = 0;
    
    while (size >= 1024 && unitIndex < units.length - 1) {
        size /= 1024;
        unitIndex++;
    }
    
    return `${size.toFixed(1)} ${units[unitIndex]}`;
};

// ====================================================================================
// FORMATEO DE CONTACTOS
// ====================================================================================

/**
 * Formatea un número de teléfono chileno
 * @param {string} phone - Número de teléfono a formatear
 * @returns {string} Teléfono formateado (ej: "+56 9 1234 5678")
 */
export const formatPhoneNumber = (phone) => {
    if (!phone || typeof phone !== 'string') {
        return '';
    }
    
    // Remover todos los caracteres no numéricos
    const cleaned = phone.replace(/\D/g, '');
    
    // Formatear según longitud
    if (cleaned.length === 8) {
        // Formato: 1234 5678
        return cleaned.replace(/(\d{4})(\d{4})/, '$1 $2');
    } else if (cleaned.length === 9) {
        // Formato: 9 1234 5678
        return `+56 ${cleaned.charAt(0)} ${cleaned.substring(1, 5)} ${cleaned.substring(5)}`;
    } else if (cleaned.length === 11 && cleaned.startsWith('56')) {
        // Formato: +56 9 1234 5678
        return `+${cleaned.substring(0, 2)} ${cleaned.substring(2, 3)} ${cleaned.substring(3, 7)} ${cleaned.substring(7)}`;
    }
    
    return phone; // Retornar original si no coincide con formatos conocidos
};

// ====================================================================================
// CONSTANTES DE FORMATEO
// ====================================================================================

export const FORMAT_CONSTANTS = {
    LOCALE: 'es-CL',
    CURRENCY_SYMBOL: '$',
    DATE_FORMAT: 'DD/MM/YYYY',
    TIME_FORMAT: 'HH:mm',
    MAX_STARS: 5,
    DEFAULT_DECIMALS: 2,
    FILE_SIZE_UNITS: ['B', 'KB', 'MB', 'GB', 'TB']
};

// ====================================================================================
// FUNCIONES DE VALIDACIÓN DE FORMATEO
// ====================================================================================

/**
 * Valida si un string es un precio válido
 * @param {string} priceString - String a validar
 * @returns {boolean} true si es válido, false si no
 */
export const isValidPriceString = (priceString) => {
    if (!priceString || typeof priceString !== 'string') {
        return false;
    }
    
    // Remover símbolos y espacios
    const cleaned = priceString.replace(/[$.,\s]/g, '');
    
    // Verificar que sea un número
    return !isNaN(cleaned) && !isNaN(parseFloat(cleaned));
};

/**
 * Valida si un string es una fecha válida
 * @param {string} dateString - String a validar
 * @returns {boolean} true si es válido, false si no
 */
export const isValidDateString = (dateString) => {
    if (!dateString || typeof dateString !== 'string') {
        return false;
    }
    
    const date = new Date(dateString);
    return !isNaN(date.getTime());
};

// ====================================================================================
// EXPORTACIONES POR DEFECTO
// ====================================================================================

export default {
    // Precios
    formatPrice,
    formatPriceNumber,
    formatPriceWithDiscount,
    
    // Fechas
    formatDate,
    formatDateLong,
    formatRelativeDate,
    
    // Ratings
    formatRating,
    formatRatingStars,
    
    // Cantidades y números
    formatQuantity,
    formatPercentage,
    
    // Texto
    formatText,
    formatTruncatedText,
    
    // Códigos
    formatDiscountCode,
    formatProductId,
    
    // Tiempo
    formatTime,
    
    // Tamaños
    formatFileSize,
    
    // Contactos
    formatPhoneNumber,
    
    // Constantes
    FORMAT_CONSTANTS,
    
    // Validaciones
    isValidPriceString,
    isValidDateString
};
