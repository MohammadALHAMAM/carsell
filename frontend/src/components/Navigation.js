import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import './Navigation.css';

function Navigation({ user, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/');
  };

  return (
    <Navbar bg="light" expand="lg" className="navbar-custom fixed-top">
      <Container>
        <Navbar.Brand as={Link} to="/" className="fw-bold">
          <span className="brand-icon">🚗</span> CarSell
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto">
            <Nav.Link as={Link} to="/">Home</Nav.Link>
            
            {user ? (
              <>
                <Nav.Link as={Link} to="/create-listing" className="btn btn-primary btn-sm ms-2">
                  + Anzeige erstellen
                </Nav.Link>
                <Nav.Link as={Link} to="/my-listings">Meine Anzeigen</Nav.Link>
                <Nav.Link as={Link} to="/messages">💬 Nachrichten</Nav.Link>
                <Nav.Link as={Link} to="/profile">Profil</Nav.Link>
                <Button variant="outline-danger" size="sm" onClick={handleLogout} className="ms-2">
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Nav.Link as={Link} to="/login">Login</Nav.Link>
                <Nav.Link as={Link} to="/register">Registrieren</Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default Navigation;
