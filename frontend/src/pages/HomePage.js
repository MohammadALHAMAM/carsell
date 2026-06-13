import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Spinner, Alert } from 'react-bootstrap';
import { listingsService } from '../services/api';
import ListingCard from '../components/ListingCard';
import SearchFilter from '../components/SearchFilter';
import './HomePage.css';

function HomePage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({});

  useEffect(() => {
    fetchListings();
  }, [filters]);

  const fetchListings = async () => {
    try {
      setLoading(true);
      const response = await listingsService.getListings(filters);
      setListings(response.data.listings);
      setError(null);
    } catch (err) {
      setError('Fehler beim Laden der Anzeigen');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (newFilters) => {
    setFilters(newFilters);
  };

  return (
    <div className="homepage py-4">
      <Container>
        <div className="hero-section mb-4 p-4 bg-primary text-white rounded">
          <h1>🚗 CarSell - Dein Marktplatz für Fahrzeuge</h1>
          <p className="lead">Finde dein Traumauto oder verkaufe deinen Wagen einfach und schnell</p>
        </div>

        <SearchFilter onSearch={handleSearch} />

        {error && <Alert variant="danger">{error}</Alert>}

        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" role="status">
              <span className="visually-hidden">Laden...</span>
            </Spinner>
          </div>
        ) : listings.length === 0 ? (
          <Alert variant="info">Keine Anzeigen gefunden. Versuche andere Filter.</Alert>
        ) : (
          <Row className="g-4">
            {listings.map((listing) => (
              <Col key={listing.id} md={6} lg={4} className="mb-3">
                <ListingCard listing={listing} />
              </Col>
            ))}
          </Row>
        )}
      </Container>
    </div>
  );
}

export default HomePage;
