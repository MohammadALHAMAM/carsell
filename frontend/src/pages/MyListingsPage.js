import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Spinner, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { listingsService } from '../services/api';
import ListingCard from '../components/ListingCard';
import './MyListingsPage.css';

function MyListingsPage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    try {
      setLoading(true);
      const response = await listingsService.getListings();
      // Hier würde man normalerweise nur die Anzeigen des aktuellen Benutzers filtern
      // Für diese Demo zeigen wir alle
      setListings(response.data.listings);
      setError(null);
    } catch (err) {
      setError('Fehler beim Laden der Anzeigen');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Möchtest du diese Anzeige wirklich löschen?')) {
      try {
        await listingsService.deleteListing(id);
        setListings(listings.filter(l => l.id !== id));
      } catch (err) {
        alert('Fehler beim Löschen der Anzeige');
      }
    }
  };

  return (
    <Container className="my-listings-container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Meine Anzeigen</h2>
        <Button variant="primary" onClick={() => navigate('/create-listing')}>
          ➕ Neue Anzeige
        </Button>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" />
        </div>
      ) : listings.length === 0 ? (
        <Alert variant="info">
          Du hast noch keine Anzeigen erstellt. <Button onClick={() => navigate('/create-listing')}>Erstelle jetzt eine!</Button>
        </Alert>
      ) : (
        <Row className="g-4">
          {listings.map((listing) => (
            <Col key={listing.id} md={6} lg={4}>
              <Card className="h-100">
                <ListingCard listing={listing} />
                <Card.Body className="d-flex gap-2">
                  <Button
                    variant="outline-primary"
                    size="sm"
                    className="flex-grow-1"
                    onClick={() => navigate(`/listings/${listing.id}`)}
                  >
                    Details
                  </Button>
                  <Button
                    variant="outline-danger"
                    size="sm"
                    onClick={() => handleDelete(listing.id)}
                  >
                    Löschen
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
}

export default MyListingsPage;
