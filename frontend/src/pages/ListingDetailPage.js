import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Spinner, Alert } from 'react-bootstrap';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { listingsService } from '../services/api';
import './ListingDetailPage.css';

function ListingDetailPage({ user }) {
  const { id } = useParams();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchListing();
  }, [id]);

  const fetchListing = async () => {
    try {
      setLoading(true);
      const response = await listingsService.getListingById(id);
      setListing(response.data);
      setError(null);
    } catch (err) {
      setError('Anzeige nicht gefunden');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container className="detail-container">
        <div className="text-center py-5">
          <Spinner animation="border" />
        </div>
      </Container>
    );
  }

  if (error || !listing) {
    return (
      <Container className="detail-container">
        <Alert variant="danger">{error}</Alert>
      </Container>
    );
  }

  const primaryImage = listing.images.find(img => img.is_primary)?.image_url || listing.images[0]?.image_url || 'https://via.placeholder.com/600x400';

  return (
    <Container className="detail-container py-4">
      <Row className="mb-4">
        <Col>
          <Button variant="outline-secondary" onClick={() => navigate('/')}>
            ← Zurück
          </Button>
        </Col>
      </Row>

      <Row>
        <Col lg={7}>
          <Card className="mb-4">
            <Card.Img variant="top" src={primaryImage} alt={listing.title} style={{ maxHeight: '500px', objectFit: 'cover' }} />
            <Card.Body>
              <h2>{listing.title}</h2>
              <div className="mb-3">
                <span className="badge bg-primary me-2">{listing.vehicle_type}</span>
                <span className="badge bg-secondary">👁️ {listing.views} Aufrufe</span>
              </div>
              <p>{listing.description}</p>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={5}>
          <Card className="mb-4">
            <Card.Body>
              <h4 className="price-tag mb-3">{listing.price.toLocaleString('de-DE')} €</h4>
              
              <div className="info-section">
                <h5>Fahrzeugdetails</h5>
                <ul className="list-unstyled">
                  <li><strong>Marke:</strong> {listing.brand}</li>
                  <li><strong>Modell:</strong> {listing.model}</li>
                  <li><strong>Jahr:</strong> {listing.year}</li>
                  <li><strong>Kilometerstand:</strong> {listing.kilometers} km</li>
                  <li><strong>Kraftstoff:</strong> {listing.fuel_type}</li>
                  <li><strong>Getriebe:</strong> {listing.transmission}</li>
                  <li><strong>Farbe:</strong> {listing.color}</li>
                </ul>
              </div>

              <div className="info-section">
                <h5>Standort</h5>
                <p>
                  📍 {listing.city}, {listing.country}
                </p>
              </div>

              <div className="info-section">
                <h5>Verkäufer</h5>
                <Card>
                  <Card.Body>
                    <p><strong>{listing.owner.username}</strong></p>
                    <p className="text-muted mb-2">{listing.owner.email}</p>
                    <p className="text-muted">⭐ Bewertung: {listing.owner.rating}/5</p>
                    {user && user.id !== listing.owner.id && (
                      <Link to="/messages">
                        <Button variant="primary" className="w-100 mt-2">
                          💬 Nachricht senden
                        </Button>
                      </Link>
                    )}
                  </Card.Body>
                </Card>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default ListingDetailPage;
