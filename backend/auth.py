from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from models import db, User
import re

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')

def validate_email(email):
    """Email validieren"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def validate_password(password):
    """Passwort validieren (min. 6 Zeichen)"""
    return len(password) >= 6

@auth_bp.route('/register', methods=['POST'])
def register():
    """Neuen Benutzer registrieren"""
    try:
        data = request.get_json()
        
        # Validierung
        if not data or not data.get('username') or not data.get('email') or not data.get('password'):
            return jsonify({'error': 'Username, Email und Passwort erforderlich'}), 400
        
        if not validate_email(data['email']):
            return jsonify({'error': 'Ungültige E-Mail-Adresse'}), 400
        
        if not validate_password(data['password']):
            return jsonify({'error': 'Passwort muss mindestens 6 Zeichen lang sein'}), 400
        
        # Benutzer existiert bereits?
        if User.query.filter_by(username=data['username']).first():
            return jsonify({'error': 'Benutzername existiert bereits'}), 409
        
        if User.query.filter_by(email=data['email']).first():
            return jsonify({'error': 'E-Mail existiert bereits'}), 409
        
        # Neuen Benutzer erstellen
        user = User(
            username=data['username'],
            email=data['email'],
            phone=data.get('phone', ''),
            city=data.get('city', '')
        )
        user.set_password(data['password'])
        
        db.session.add(user)
        db.session.commit()
        
        # JWT Token erstellen
        access_token = create_access_token(identity=user.id)
        
        return jsonify({
            'message': 'Benutzer erfolgreich registriert',
            'user': user.to_dict(),
            'access_token': access_token
        }), 201
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    """Benutzer anmelden"""
    try:
        data = request.get_json()
        
        if not data or not data.get('email') or not data.get('password'):
            return jsonify({'error': 'E-Mail und Passwort erforderlich'}), 400
        
        user = User.query.filter_by(email=data['email']).first()
        
        if not user or not user.check_password(data['password']):
            return jsonify({'error': 'Ungültige E-Mail oder Passwort'}), 401
        
        # JWT Token erstellen
        access_token = create_access_token(identity=user.id)
        
        return jsonify({
            'message': 'Erfolgreich angemeldet',
            'user': user.to_dict(),
            'access_token': access_token
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/profile', methods=['GET'])
@jwt_required()
def get_profile():
    """Aktuelles Benutzerprofil abrufen"""
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'error': 'Benutzer nicht gefunden'}), 404
        
        return jsonify(user.to_dict()), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    """Benutzerprofil aktualisieren"""
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'error': 'Benutzer nicht gefunden'}), 404
        
        data = request.get_json()
        
        # Profil aktualisieren
        if 'phone' in data:
            user.phone = data['phone']
        if 'city' in data:
            user.city = data['city']
        if 'bio' in data:
            user.bio = data['bio']
        
        db.session.commit()
        
        return jsonify({
            'message': 'Profil aktualisiert',
            'user': user.to_dict()
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500