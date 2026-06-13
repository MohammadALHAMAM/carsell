from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Listing, ListingImage, Message, User, VehicleType
from sqlalchemy import or_, and_

listings_bp = Blueprint('listings', __name__, url_prefix='/api/listings')
messages_bp = Blueprint('messages', __name__, url_prefix='/api/messages')

# ==================== LISTINGS ROUTES ====================

@listings_bp.route('', methods=['GET'])
def get_listings():
    """Alle Anzeigen abrufen mit Filtern"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 12, type=int)
        
        # Filter
        brand = request.args.get('brand', '')
        min_price = request.args.get('min_price', type=float)
        max_price = request.args.get('max_price', type=float)
        city = request.args.get('city', '')
        vehicle_type = request.args.get('vehicle_type', '')
        search = request.args.get('search', '')
        
        query = Listing.query.filter_by(is_active=True, is_sold=False)
        
        # Search Filter
        if search:
            query = query.filter(
                or_(
                    Listing.title.ilike(f'%{search}%'),
                    Listing.brand.ilike(f'%{search}%'),
                    Listing.model.ilike(f'%{search}%')
                )
            )
        
        # Brand Filter
        if brand:
            query = query.filter(Listing.brand.ilike(f'%{brand}%'))
        
        # Preis Filter
        if min_price is not None:
            query = query.filter(Listing.price >= min_price)
        if max_price is not None:
            query = query.filter(Listing.price <= max_price)
        
        # Stadt Filter
        if city:
            query = query.filter(Listing.city.ilike(f'%{city}%'))
        
        # Fahrzeugtyp Filter
        if vehicle_type:
            try:
                v_type = VehicleType[vehicle_type.upper()]
                query = query.filter(Listing.vehicle_type == v_type)
            except KeyError:
                pass
        
        # Pagination
        paginated = query.order_by(Listing.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        listings = [listing.to_dict() for listing in paginated.items]
        
        return jsonify({
            'listings': listings,
            'total': paginated.total,
            'pages': paginated.pages,
            'current_page': page
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@listings_bp.route('/<int:listing_id>', methods=['GET'])
def get_listing(listing_id):
    """Einzelne Anzeige abrufen"""
    try:
        listing = Listing.query.get(listing_id)
        
        if not listing:
            return jsonify({'error': 'Anzeige nicht gefunden'}), 404
        
        # Views erhöhen
        listing.views += 1
        db.session.commit()
        
        return jsonify(listing.to_dict()), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@listings_bp.route('', methods=['POST'])
@jwt_required()
def create_listing():
    """Neue Anzeige erstellen"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        
        # Validierung
        required_fields = ['title', 'description', 'price', 'brand', 'model', 'city']
        if not all(field in data for field in required_fields):
            return jsonify({'error': 'Alle erforderlichen Felder müssen ausgefüllt sein'}), 400
        
        # Fahrzeugtyp validieren
        vehicle_type = data.get('vehicle_type', 'AUTO').upper()
        try:
            v_type = VehicleType[vehicle_type]
        except KeyError:
            return jsonify({'error': 'Ungültiger Fahrzeugtyp'}), 400
        
        # Neue Anzeige erstellen
        listing = Listing(
            user_id=user_id,
            title=data['title'],
            description=data['description'],
            price=float(data['price']),
            vehicle_type=v_type,
            brand=data['brand'],
            model=data['model'],
            year=data.get('year'),
            kilometers=data.get('kilometers'),
            fuel_type=data.get('fuel_type'),
            transmission=data.get('transmission'),
            color=data.get('color'),
            city=data['city'],
            country=data.get('country', 'Deutschland')
        )
        
        db.session.add(listing)
        db.session.commit()
        
        return jsonify({
            'message': 'Anzeige erstellt',
            'listing': listing.to_dict()
        }), 201
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@listings_bp.route('/<int:listing_id>', methods=['PUT'])
@jwt_required()
def update_listing(listing_id):
    """Anzeige aktualisieren"""
    try:
        user_id = get_jwt_identity()
        listing = Listing.query.get(listing_id)
        
        if not listing:
            return jsonify({'error': 'Anzeige nicht gefunden'}), 404
        
        # Nur der Besitzer kann die Anzeige bearbeiten
        if listing.user_id != user_id:
            return jsonify({'error': 'Keine Berechtigung'}), 403
        
        data = request.get_json()
        
        # Felder aktualisieren
        if 'title' in data:
            listing.title = data['title']
        if 'description' in data:
            listing.description = data['description']
        if 'price' in data:
            listing.price = float(data['price'])
        if 'year' in data:
            listing.year = data['year']
        if 'kilometers' in data:
            listing.kilometers = data['kilometers']
        if 'fuel_type' in data:
            listing.fuel_type = data['fuel_type']
        if 'transmission' in data:
            listing.transmission = data['transmission']
        if 'color' in data:
            listing.color = data['color']
        if 'is_active' in data:
            listing.is_active = data['is_active']
        if 'is_sold' in data:
            listing.is_sold = data['is_sold']
        
        db.session.commit()
        
        return jsonify({
            'message': 'Anzeige aktualisiert',
            'listing': listing.to_dict()
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@listings_bp.route('/<int:listing_id>', methods=['DELETE'])
@jwt_required()
def delete_listing(listing_id):
    """Anzeige löschen"""
    try:
        user_id = get_jwt_identity()
        listing = Listing.query.get(listing_id)
        
        if not listing:
            return jsonify({'error': 'Anzeige nicht gefunden'}), 404
        
        # Nur der Besitzer kann die Anzeige löschen
        if listing.user_id != user_id:
            return jsonify({'error': 'Keine Berechtigung'}), 403
        
        db.session.delete(listing)
        db.session.commit()
        
        return jsonify({'message': 'Anzeige gelöscht'}), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# ==================== MESSAGES ROUTES ====================

@messages_bp.route('', methods=['POST'])
@jwt_required()
def send_message():
    """Nachricht senden"""
    try:
        sender_id = get_jwt_identity()
        data = request.get_json()
        
        if not data or not data.get('receiver_id') or not data.get('content'):
            return jsonify({'error': 'Empfänger und Nachricht erforderlich'}), 400
        
        receiver_id = data['receiver_id']
        
        # Empfänger existiert?
        receiver = User.query.get(receiver_id)
        if not receiver:
            return jsonify({'error': 'Empfänger nicht gefunden'}), 404
        
        message = Message(
            sender_id=sender_id,
            receiver_id=receiver_id,
            listing_id=data.get('listing_id'),
            content=data['content']
        )
        
        db.session.add(message)
        db.session.commit()
        
        return jsonify({
            'message': 'Nachricht gesendet',
            'data': message.to_dict()
        }), 201
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@messages_bp.route('/conversation/<int:user_id>', methods=['GET'])
@jwt_required()
def get_conversation(user_id):
    """Konversation zwischen zwei Benutzern abrufen"""
    try:
        current_user_id = get_jwt_identity()
        
        messages = Message.query.filter(
            or_(
                and_(Message.sender_id == current_user_id, Message.receiver_id == user_id),
                and_(Message.sender_id == user_id, Message.receiver_id == current_user_id)
            )
        ).order_by(Message.created_at.asc()).all()
        
        # Alle Nachrichten als gelesen markieren
        for msg in messages:
            if msg.receiver_id == current_user_id:
                msg.is_read = True
        db.session.commit()
        
        return jsonify([msg.to_dict() for msg in messages]), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@messages_bp.route('/inbox', methods=['GET'])
@jwt_required()
def get_inbox():
    """Posteingang abrufen"""
    try:
        user_id = get_jwt_identity()
        
        # Letzte Nachricht von jedem Benutzer
        messages = Message.query.filter_by(receiver_id=user_id).order_by(
            Message.created_at.desc()
        ).all()
        
        # Eindeutige Gespräche
        conversations = {}
        for msg in messages:
            if msg.sender_id not in conversations:
                conversations[msg.sender_id] = msg.to_dict()
        
        return jsonify(list(conversations.values())), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500