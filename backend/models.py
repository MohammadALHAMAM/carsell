from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from datetime import datetime
import enum

db = SQLAlchemy()
bcrypt = Bcrypt()

class User(db.Model):
    """Benutzer Modell"""
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False, index=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    phone = db.Column(db.String(20))
    city = db.Column(db.String(100))
    profile_image = db.Column(db.String(255))
    bio = db.Column(db.Text)
    rating = db.Column(db.Float, default=5.0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    listings = db.relationship('Listing', backref='owner', lazy=True, cascade='all, delete-orphan')
    sent_messages = db.relationship('Message', foreign_keys='Message.sender_id', backref='sender', lazy=True)
    received_messages = db.relationship('Message', foreign_keys='Message.receiver_id', backref='receiver', lazy=True)
    
    def set_password(self, password):
        """Passwort hashen"""
        self.password_hash = bcrypt.generate_password_hash(password).decode('utf-8')
    
    def check_password(self, password):
        """Passwort überprüfen"""
        return bcrypt.check_password_hash(self.password_hash, password)
    
    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'phone': self.phone,
            'city': self.city,
            'profile_image': self.profile_image,
            'bio': self.bio,
            'rating': self.rating,
            'created_at': self.created_at.isoformat()
        }

class VehicleType(enum.Enum):
    """Fahrzeugtypen"""
    AUTO = "Auto"
    MOTORRAD = "Motorrad"

class Listing(db.Model):
    """Fahrzeug-Anzeige Modell"""
    __tablename__ = 'listings'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=False)
    price = db.Column(db.Float, nullable=False)
    
    # Fahrzeug Details
    vehicle_type = db.Column(db.Enum(VehicleType), default=VehicleType.AUTO)
    brand = db.Column(db.String(100), nullable=False, index=True)
    model = db.Column(db.String(100), nullable=False)
    year = db.Column(db.Integer)
    kilometers = db.Column(db.Integer)
    fuel_type = db.Column(db.String(50))  # Benzin, Diesel, Elektro, etc.
    transmission = db.Column(db.String(50))  # Manuell, Automatik
    color = db.Column(db.String(50))
    
    # Standort
    city = db.Column(db.String(100), nullable=False, index=True)
    country = db.Column(db.String(100))
    
    # Status
    is_active = db.Column(db.Boolean, default=True, index=True)
    is_sold = db.Column(db.Boolean, default=False)
    views = db.Column(db.Integer, default=0)
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    images = db.relationship('ListingImage', backref='listing', lazy=True, cascade='all, delete-orphan')
    messages = db.relationship('Message', backref='listing', lazy=True)
    
    def to_dict(self, include_owner=True):
        data = {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'price': self.price,
            'vehicle_type': self.vehicle_type.value,
            'brand': self.brand,
            'model': self.model,
            'year': self.year,
            'kilometers': self.kilometers,
            'fuel_type': self.fuel_type,
            'transmission': self.transmission,
            'color': self.color,
            'city': self.city,
            'country': self.country,
            'is_active': self.is_active,
            'is_sold': self.is_sold,
            'views': self.views,
            'images': [img.to_dict() for img in self.images],
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }
        
        if include_owner:
            data['owner'] = self.owner.to_dict()
        
        return data

class ListingImage(db.Model):
    """Bilder für Fahrzeug-Anzeigen"""
    __tablename__ = 'listing_images'
    
    id = db.Column(db.Integer, primary_key=True)
    listing_id = db.Column(db.Integer, db.ForeignKey('listings.id'), nullable=False)
    image_url = db.Column(db.String(255), nullable=False)
    is_primary = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'image_url': self.image_url,
            'is_primary': self.is_primary
        }

class Message(db.Model):
    """Nachrichten zwischen Benutzern"""
    __tablename__ = 'messages'
    
    id = db.Column(db.Integer, primary_key=True)
    sender_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    receiver_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    listing_id = db.Column(db.Integer, db.ForeignKey('listings.id'))
    content = db.Column(db.Text, nullable=False)
    is_read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'sender': self.sender.to_dict(),
            'receiver': self.receiver.to_dict(),
            'content': self.content,
            'is_read': self.is_read,
            'created_at': self.created_at.isoformat()
        }