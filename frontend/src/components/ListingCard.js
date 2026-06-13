import React from 'react';
import { Card, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import './ListingCard.css';

function ListingCard({ listing }) {
  const primaryImage = listing.images.find(img => img.is_primary)?.image_url || listing.images[0]?.image_url || 'https://via.placeholder.com/300x200';

  return (
    <Card className="card-listing h-100">
      <Card.Img variant="top" src={primaryImage} alt={listing.title} style={{ height: '200px', objectFit: 'cover' }} />
      <Card.Body>
        <div className="d-flex justify-content-between align-items-start mb-2">
          <Card.Title className="mb-0 flex-grow-1">{listing.title}</Card.Title>
          <span className="badge bg-secondary">{listing.vehicle_type}</span>
        </div>
        
        <p className="text-muted mb-2">
          <small>{listing.brand} {listing.model} • {listing.year}</small>
        </p>
        
        <div className="mb-2">
          <small className="text-muted">
            <span className="me-2">📍 {listing.city}</span>
            <span>⏱️ {listing.kilometers} km</span>
          </small>
        </div>
        
        <div className="d-flex justify-content-between align-items-center">
          <span className="price-tag">{listing.price.toLocaleString('de-DE')} €</span>
          <Link to={`/listings/${listing.id}`}>
            <Button variant="primary" size="sm">Details</Button>
          </Link>
        </div>
      </Card.Body>
    </Card>
  );
}

export default ListingCard;
