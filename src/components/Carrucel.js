import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

/**
 * Componente Carrusel para mostrar productos destacados
 * 
 * Este componente incluye:
 * - Indicadores de navegación
 * - Imágenes de productos destacados con funcionalidad de click
 * - Controles de navegación anterior/siguiente
 * - Auto-play opcional
 * - Navegación por teclado
 * 
 * @param {Object} props - Propiedades del componente
 * @param {Array} props.slides - Array de objetos con información de cada slide
 * @param {Function} props.onSlideClick - Función callback cuando se hace click en una imagen
 * @param {boolean} props.autoPlay - Activar reproducción automática
 * @param {number} props.autoPlayInterval - Intervalo en ms para auto-play (por defecto: 5000)
 * @param {string} props.carouselId - ID único para el carrusel (por defecto: "carruselPrincipal")
 * @param {string} props.className - Clases CSS adicionales
 * @param {boolean} props.showIndicators - Mostrar indicadores de navegación
 * @param {boolean} props.showControls - Mostrar controles de navegación
 */
const Carrucel = ({
  slides = [],
  onSlideClick,
  autoPlay = true,
  autoPlayInterval = 5000,
  carouselId = "carruselPrincipal",
  className = "",
  showIndicators = true,
  showControls = true
}) => {
  // Estado para manejar el slide activo
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(autoPlay);

  /**
   * Maneja el click en un indicador
   * @param {number} index - Índice del slide a mostrar
   */
  const handleIndicatorClick = (index) => {
    setActiveIndex(index);
    setIsPlaying(false); // Pausar auto-play al hacer click manual
  };

  /**
   * Navega al slide anterior
   */
  const goToPrevious = () => {
    const newIndex = activeIndex === 0 ? slides.length - 1 : activeIndex - 1;
    setActiveIndex(newIndex);
    setIsPlaying(false);
  };

  /**
   * Navega al slide siguiente
   */
  const goToNext = () => {
    const newIndex = activeIndex === slides.length - 1 ? 0 : activeIndex + 1;
    setActiveIndex(newIndex);
  };

  /**
   * Maneja el click en una imagen del carrusel
   * @param {string} productId - ID del producto
   * @param {string} productName - Nombre del producto
   */
  const handleSlideClick = (productId, productName) => {
    if (onSlideClick) {
      onSlideClick(productId, productName);
    }
  };

  /**
   * Maneja eventos de teclado para navegación
   * @param {KeyboardEvent} e - Evento de teclado
   */
  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      goToPrevious();
    } else if (e.key === 'ArrowRight') {
      goToNext();
    } else if (e.key === ' ') {
      e.preventDefault();
      setIsPlaying(!isPlaying);
    }
  };

  // Efecto para auto-play
  useEffect(() => {
    if (isPlaying && slides.length > 1) {
      const interval = setInterval(() => {
        setActiveIndex((prevIndex) => 
          prevIndex === slides.length - 1 ? 0 : prevIndex + 1
        );
      }, autoPlayInterval);

      return () => clearInterval(interval);
    }
  }, [isPlaying, slides.length, autoPlayInterval]);

  // Datos por defecto si no se proporcionan slides
  const defaultSlides = [
    {
      id: 'TE002',
      name: 'Torta Especial de Boda',
      image: '/assets/images/carrusel1.png',
      alt: 'Torta Especial de Boda'
    },
    {
      id: 'PSA002',
      name: 'Cheesecake de Maracuyá Sin Azúcar',
      image: '/assets/images/carrusel2.png',
      alt: 'Cheesecake de Maracuyá Sin Azúcar'
    },
    {
      id: 'TT003',
      name: 'Torta Circular de Frutilla',
      image: '/assets/images/carrusel3.png',
      alt: 'Torta Circular de Frutilla'
    },
    {
      id: 'TE001',
      name: 'Torta Especial de Cumpleaños',
      image: '/assets/images/carrusel4.png',
      alt: 'Torta Especial de Cumpleaños'
    }
  ];

  const slidesToRender = slides.length > 0 ? slides : defaultSlides;

  return (
    <div 
      id={carouselId} 
      className={`carousel slide ${className}`}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="region"
      aria-label="Carrusel de productos destacados"
    >
      
      {/* Indicadores de navegación */}
      {showIndicators && slidesToRender.length > 1 && (
        <div className="carousel-indicators">
          {slidesToRender.map((_, index) => (
            <button
              key={index}
              type="button"
              className={activeIndex === index ? 'active' : ''}
              onClick={() => handleIndicatorClick(index)}
              aria-current={activeIndex === index ? 'true' : 'false'}
              aria-label={`Ir al slide ${index + 1}`}
            />
          ))}
        </div>
      )}

      {/* Contenido del carrusel */}
      <div className="carousel-inner">
        {slidesToRender.map((slide, index) => (
          <div
            key={slide.id || index}
            className={`carousel-item ${activeIndex === index ? 'active' : ''}`}
          >
            <img
              src={slide.image}
              className="d-block w-100 carousel-clickable"
              alt={slide.alt || slide.name}
              onClick={() => handleSlideClick(slide.id, slide.name)}
              style={{ cursor: 'pointer' }}
              title="Click para ver detalles"
              loading={index === 0 ? 'eager' : 'lazy'}
            />
          </div>
        ))}
      </div>

      {/* Controles de navegación */}
      {showControls && slidesToRender.length > 1 && (
        <>
          <button
            className="carousel-control-prev"
            type="button"
            onClick={goToPrevious}
            aria-label="Slide anterior"
          >
            <span className="carousel-control-prev-icon" aria-hidden="true"></span>
            <span className="visually-hidden">Anterior</span>
          </button>
          
          <button
            className="carousel-control-next"
            type="button"
            onClick={goToNext}
            aria-label="Slide siguiente"
          >
            <span className="carousel-control-next-icon" aria-hidden="true"></span>
            <span className="visually-hidden">Siguiente</span>
          </button>
        </>
      )}

      {/* Indicador de reproducción automática */}
      {autoPlay && slidesToRender.length > 1 && (
        <div className="carousel-play-controls position-absolute top-0 end-0 p-2">
          <button
            className="btn btn-sm btn-outline-secondary"
            onClick={() => setIsPlaying(!isPlaying)}
            aria-label={isPlaying ? 'Pausar carrusel' : 'Reproducir carrusel'}
            title={isPlaying ? 'Pausar' : 'Reproducir'}
          >
            <i className={`fas ${isPlaying ? 'fa-pause' : 'fa-play'}`}></i>
          </button>
        </div>
      )}
    </div>
  );
};

// Definición de PropTypes para validación de tipos
Carrucel.propTypes = {
  slides: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    image: PropTypes.string.isRequired,
    alt: PropTypes.string
  })),
  onSlideClick: PropTypes.func,
  autoPlay: PropTypes.bool,
  autoPlayInterval: PropTypes.number,
  carouselId: PropTypes.string,
  className: PropTypes.string,
  showIndicators: PropTypes.bool,
  showControls: PropTypes.bool
};

// Valores por defecto para las props
Carrucel.defaultProps = {
  slides: [],
  autoPlay: true,
  autoPlayInterval: 5000,
  carouselId: "carruselPrincipal",
  className: "",
  showIndicators: true,
  showControls: true
};

export default Carrucel;
