import React, { useState } from 'react';
import { Form, Button, Row, Col } from 'react-bootstrap';
import './SearchFilter.css';

function SearchFilter({ onSearch }) {
  const [filters, setFilters] = useState({
    search: '',
    brand: '',
    min_price: '',
    max_price: '',
    city: '',
    vehicle_type: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters({ ...filters, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(filters);
  };

  const handleReset = () => {
    setFilters({
      search: '',
      brand: '',
      min_price: '',
      max_price: '',
      city: '',
      vehicle_type: '',
    });
    onSearch({});
  };

  return (
    <Form onSubmit={handleSubmit} className="search-filter-form mb-4 p-3 bg-white rounded">
      <Row className="g-3">
        <Col md={12}>
          <Form.Group>
            <Form.Control
              type="text"
              placeholder="Suchbegriff (Titel, Marke, Modell)"
              name="search"
              value={filters.search}
              onChange={handleChange}
            />
          </Form.Group>
        </Col>
        
        <Col md={6}>
          <Form.Group>
            <Form.Control
              type="text"
              placeholder="Marke"
              name="brand"
              value={filters.brand}
              onChange={handleChange}
            />
          </Form.Group>
        </Col>
        
        <Col md={6}>
          <Form.Group>
            <Form.Control
              type="text"
              placeholder="Stadt"
              name="city"
              value={filters.city}
              onChange={handleChange}
            />
          </Form.Group>
        </Col>
        
        <Col md={4}>
          <Form.Group>
            <Form.Control
              type="number"
              placeholder="Min. Preis"
              name="min_price"
              value={filters.min_price}
              onChange={handleChange}
            />
          </Form.Group>
        </Col>
        
        <Col md={4}>
          <Form.Group>
            <Form.Control
              type="number"
              placeholder="Max. Preis"
              name="max_price"
              value={filters.max_price}
              onChange={handleChange}
            />
          </Form.Group>
        </Col>
        
        <Col md={4}>
          <Form.Group>
            <Form.Select name="vehicle_type" value={filters.vehicle_type} onChange={handleChange}>
              <option value="">Fahrzeugtyp</option>
              <option value="auto">Auto</option>
              <option value="motorrad">Motorrad</option>
            </Form.Select>
          </Form.Group>
        </Col>
        
        <Col md={12}>
          <div className="d-flex gap-2">
            <Button variant="primary" type="submit" className="flex-grow-1">
              🔍 Suchen
            </Button>
            <Button variant="outline-secondary" onClick={handleReset}>
              Zurücksetzen
            </Button>
          </div>
        </Col>
      </Row>
    </Form>
  );
}

export default SearchFilter;
