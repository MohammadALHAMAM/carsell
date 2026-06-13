import React, { useState } from 'react';
import { Container, Form, Button, Card, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { listingsService } from '../services/api';
import './CreateListingPage.css';

function CreateListingPage() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    vehicle_type: 'AUTO',
    brand: '',
    model: '',
    year: new Date().getFullYear(),
    kilometers: '',
    fuel_type: 'Benzin',
    transmission: 'Manuell',
    color: '',
    city: '',
    country: 'Deutschland',
  });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await listingsService.createListing(formData);
      setSuccess(true);
      setTimeout(() => {
        navigate('/my-listings');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Fehler beim Erstellen der Anzeige');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="create-container py-4">
      <Card>
        <Card.Body>
          <h2 className="text-center mb-4">➕ Neue Anzeige erstellen</h2>
          
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">Anzeige erfolgreich erstellt!</Alert>}
          
          <Form onSubmit={handleSubmit}>
            <h5 className="mt-4 mb-3">Grundinformationen</h5>
            
            <Form.Group className="mb-3">
              <Form.Label>Titel</Form.Label>
              <Form.Control
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="z.B. BMW 320i, 2019, sehr guter Zustand"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Beschreibung</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Detaillierte Beschreibung des Fahrzeugs..."
                required
              />
            </Form.Group>

            <h5 className="mt-4 mb-3">Fahrzeugdetails</h5>
            
            <Form.Group className="mb-3">
              <Form.Label>Fahrzeugtyp</Form.Label>
              <Form.Select name="vehicle_type" value={formData.vehicle_type} onChange={handleChange}>
                <option value="AUTO">Auto</option>
                <option value="MOTORRAD">Motorrad</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Marke</Form.Label>
              <Form.Control
                type="text"
                name="brand"
                value={formData.brand}
                onChange={handleChange}
                placeholder="z.B. BMW, Audi, Mercedes"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Modell</Form.Label>
              <Form.Control
                type="text"
                name="model"
                value={formData.model}
                onChange={handleChange}
                placeholder="z.B. 320i, A4, C-Klasse"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Baujahr</Form.Label>
              <Form.Control
                type="number"
                name="year"
                value={formData.year}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Kilometerstand</Form.Label>
              <Form.Control
                type="number"
                name="kilometers"
                value={formData.kilometers}
                onChange={handleChange}
                placeholder="z.B. 120000"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Kraftstofftyp</Form.Label>
              <Form.Select name="fuel_type" value={formData.fuel_type} onChange={handleChange}>
                <option value="Benzin">Benzin</option>
                <option value="Diesel">Diesel</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Elektro">Elektro</option>
                <option value="LPG">LPG</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Getriebe</Form.Label>
              <Form.Select name="transmission" value={formData.transmission} onChange={handleChange}>
                <option value="Manuell">Manuell</option>
                <option value="Automatik">Automatik</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Farbe</Form.Label>
              <Form.Control
                type="text"
                name="color"
                value={formData.color}
                onChange={handleChange}
                placeholder="z.B. Blau, Schwarz, Weiß"
              />
            </Form.Group>

            <h5 className="mt-4 mb-3">Preis & Standort</h5>
            
            <Form.Group className="mb-3">
              <Form.Label>Preis (€)</Form.Label>
              <Form.Control
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="z.B. 15000"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Stadt</Form.Label>
              <Form.Control
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="z.B. Berlin, München"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Land</Form.Label>
              <Form.Control
                type="text"
                name="country"
                value={formData.country}
                onChange={handleChange}
              />
            </Form.Group>

            <Button variant="primary" type="submit" className="w-100 mt-4" disabled={loading}>
              {loading ? 'Erstelle Anzeige...' : 'Anzeige erstellen'}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default CreateListingPage;
