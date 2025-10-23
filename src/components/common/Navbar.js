import React, { useState } from 'react';
import { Navbar, Nav, Container, Offcanvas, Form, Button, Dropdown, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaSearch, FaUser, FaShoppingCart, FaSignInAlt, FaUserPlus } from 'react-icons/fa';
import logoMilsabores from '../../../assets/images/logo-milsabores.png';

const NavbarComponent = () => {
    const [cartCount, setCartCount] = useState(0);
    const [cartTotal, setCartTotal] = useState(0);
    const [searchQuery, setSearchQuery] = useState('');

    // Función para mostrar el modal del carrito
    const handleShowCartModal = () => {
        // Esta función se conectará con el contexto del carrito
        console.log('Mostrando modal del carrito');
    };

    // Función para manejar la búsqueda
    const handleSearch = (e) => {
        e.preventDefault();
        console.log('Buscando:', searchQuery);
        // Aquí se implementará la lógica de búsqueda
    };

    return (
        <>
            {/* Navbar Principal */}
            <Navbar expand="lg" className="navbar-light bg-white shadow-sm sticky-top">
                <Container fluid className="px-4">
                    <div className="row w-100 align-items-center">
                        {/* Logo */}
                        <div className="col-auto px-3">
                            <Navbar.Brand as={Link} to="/" className="d-flex align-items-center">
                                <img 
                                    src={logoMilsabores} 
                                    alt="Mil Sabores Logo" 
                                    className="me-2"
                                    style={{ width: '102px' }}
                                />
                            </Navbar.Brand>
                        </div>

                        {/* Nombre de la pastelería - Solo visible en móvil/tablet */}
                        <div className="col d-lg-none text-center">
                            <h5 className="mb-0 fw-bold text-dark">Mil Sabores</h5>
                            <small className="text-pink">Pastelería</small>
                        </div>

                        {/* Enlaces de navegación - Desktop */}
                        <div className="col-auto px-3 d-none d-lg-block">
                            <Nav className="d-flex flex-row">
                                <Nav.Link as={Link} to="/" className="fw-medium px-2 me-4">
                                    Inicio
                                </Nav.Link>
                                <Nav.Link as={Link} to="/#productos" className="fw-medium px-2 me-4">
                                    Productos
                                </Nav.Link>
                                <Nav.Link as={Link} to="/#sobre-nosotros" className="fw-medium px-2">
                                    Sobre Nosotros
                                </Nav.Link>
                            </Nav>
                        </div>

                        {/* Barra de búsqueda - Desktop */}
                        <div className="col px-4 d-none d-lg-block">
                            <Form onSubmit={handleSearch} className="position-relative">
                                <FaSearch className="position-absolute top-50 start-0 translate-middle-y ms-3 text-pink" />
                                <Form.Control
                                    type="text"
                                    placeholder="Buscar..."
                                    className="ps-5 border-pink bg-white search-input"
                                    style={{ borderRadius: '25px' }}
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </Form>
                        </div>

                        {/* Usuario y Carrito - Desktop */}
                        <div className="col-auto px-3 d-none d-lg-block">
                            <div className="d-flex align-items-center gap-4">
                                {/* Dropdown de Mi Cuenta */}
                                <Dropdown>
                                    <Dropdown.Toggle
                                        as="div"
                                        className="d-flex flex-column align-items-center px-2"
                                        style={{ cursor: 'pointer' }}
                                        id="miCuentaDropdown"
                                    >
                                        <FaUser className="text-pink" />
                                        <small className="text-dark fw-medium">Mi cuenta</small>
                                    </Dropdown.Toggle>

                                    <Dropdown.Menu align="end">
                                        <Dropdown.Item as={Link} to="/login">
                                            <FaSignInAlt className="me-2" />
                                            Iniciar sesión
                                        </Dropdown.Item>
                                        <Dropdown.Item as={Link} to="/registro">
                                            <FaUserPlus className="me-2" />
                                            Crear una cuenta
                                        </Dropdown.Item>
                                    </Dropdown.Menu>
                                </Dropdown>

                                {/* Carrito */}
                                <div 
                                    className="d-flex flex-column align-items-center px-2 position-relative"
                                    style={{ cursor: 'pointer' }}
                                    onClick={handleShowCartModal}
                                >
                                    <FaShoppingCart className="text-pink" />
                                    <small className="text-dark fw-medium cart-price">
                                        Carrito ${cartTotal}
                                    </small>
                                    {cartCount > 0 && (
                                        <Badge 
                                            bg="danger" 
                                            className="position-absolute top-0 start-100 translate-middle rounded-pill cart-counter"
                                        >
                                            {cartCount}
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Botón Hamburger - Móvil */}
                        <div className="col-auto d-lg-none px-3">
                            <Navbar.Toggle aria-controls="offcanvasNavbar">
                                <span className="hamburger-line"></span>
                                <span className="hamburger-line"></span>
                                <span className="hamburger-line"></span>
                            </Navbar.Toggle>
                        </div>
                    </div>
                </Container>
            </Navbar>

            {/* Offcanvas Menu - Móvil */}
            <Offcanvas show={false} placement="end" id="offcanvasNavbar">
                <Offcanvas.Header closeButton>
                    <Offcanvas.Title>
                        <img 
                            src={logoMilsabores} 
                            alt="Mil Sabores Logo" 
                            style={{ width: '60px' }}
                        />
                    </Offcanvas.Title>
                </Offcanvas.Header>
                
                <Offcanvas.Body>
                    {/* Enlaces de navegación - Móvil */}
                    <Nav className="navbar-nav">
                        <Nav.Link as={Link} to="/" className="fw-medium py-3">
                            Inicio
                        </Nav.Link>
                        <Nav.Link as={Link} to="/#productos" className="fw-medium py-3">
                            Productos
                        </Nav.Link>
                        <Nav.Link as={Link} to="/#sobre-nosotros" className="fw-medium py-3">
                            Sobre Nosotros
                        </Nav.Link>
                    </Nav>

                    {/* Barra de búsqueda - Móvil */}
                    <div className="mt-4">
                        <Form onSubmit={handleSearch} className="position-relative">
                            <FaSearch className="position-absolute top-50 start-0 translate-middle-y ms-3 text-pink" />
                            <Form.Control
                                type="text"
                                placeholder="Buscar..."
                                className="ps-5 border-pink bg-white search-input"
                                style={{ borderRadius: '25px' }}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </Form>
                    </div>

                    {/* Usuario y Carrito - Móvil */}
                    <div className="mt-4 d-flex flex-column gap-3">
                        {/* Mi Cuenta - Móvil */}
                        <div className="d-flex flex-column gap-2">
                            <div className="d-flex align-items-center gap-3 p-3 bg-light rounded">
                                <FaUser className="text-pink" />
                                <span className="fw-medium">Mi cuenta</span>
                            </div>
                            <div className="ps-3 d-flex flex-column gap-2">
                                <Button as={Link} to="/login" variant="primary" size="sm">
                                    <FaSignInAlt className="me-2" />
                                    Iniciar sesión
                                </Button>
                                <Button as={Link} to="/registro" variant="outline-primary" size="sm">
                                    <FaUserPlus className="me-2" />
                                    Crear una cuenta
                                </Button>
                            </div>
                        </div>

                        {/* Carrito - Móvil */}
                        <div 
                            className="d-flex align-items-center gap-3 p-3 bg-light rounded position-relative"
                            style={{ cursor: 'pointer' }}
                            onClick={handleShowCartModal}
                        >
                            <FaShoppingCart className="text-pink" />
                            <span className="fw-medium cart-price">
                                Carrito ${cartTotal}
                            </span>
                            {cartCount > 0 && (
                                <Badge 
                                    bg="danger" 
                                    className="position-absolute top-0 start-100 translate-middle rounded-pill cart-counter"
                                >
                                    {cartCount}
                                </Badge>
                            )}
                        </div>
                    </div>
                </Offcanvas.Body>
            </Offcanvas>
        </>
    );
};

export default NavbarComponent;