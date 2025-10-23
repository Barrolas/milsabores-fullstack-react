import React from 'react';
import PropTypes from 'prop-types';

/**
 * Componente Footer para la aplicación Mil Sabores
 * 
 * Este componente incluye:
 * - Información de copyright de la empresa
 * - Mensaje de amor hacia los clientes
 * - Diseño responsive con Bootstrap
 * 
 * @param {Object} props - Propiedades del componente
 * @param {string} props.companyName - Nombre de la empresa (por defecto: "Pastelería Mil Sabores")
 * @param {number} props.currentYear - Año actual para el copyright (por defecto: año actual)
 * @param {string} props.loveMessage - Mensaje de amor hacia los clientes
 * @param {string} props.className - Clases CSS adicionales para el footer
 * @param {boolean} props.showLoveMessage - Mostrar u ocultar el mensaje de amor
 */
const Footer = ({
  companyName = "Pastelería Mil Sabores",
  currentYear = new Date().getFullYear(),
  loveMessage = "Hecho con amor para nuestros clientes",
  className = "",
  showLoveMessage = true
}) => {
  return (
    <footer className={`bg-light py-4 mt-5 ${className}`}>
      <div className="container">
        <div className="row">
          
          {/* Información de copyright */}
          <div className="col-md-6 text-center text-md-start">
            <p className="mb-0 text-muted">
              © {currentYear} {companyName}. Todos los derechos reservados.
            </p>
          </div>
          
          {/* Mensaje de amor hacia los clientes */}
          {showLoveMessage && (
            <div className="col-md-6 text-center text-md-end">
              <p className="mb-0 text-muted">
                <i className="fas fa-heart text-danger me-1"></i>
                {loveMessage}
              </p>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
};

// Definición de PropTypes para validación de tipos
Footer.propTypes = {
  companyName: PropTypes.string,
  currentYear: PropTypes.number,
  loveMessage: PropTypes.string,
  className: PropTypes.string,
  showLoveMessage: PropTypes.bool
};

// Valores por defecto para las props
Footer.defaultProps = {
  companyName: "Pastelería Mil Sabores",
  currentYear: new Date().getFullYear(),
  loveMessage: "Hecho con amor para nuestros clientes",
  className: "",
  showLoveMessage: true
};

export default Footer;
