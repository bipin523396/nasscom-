from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from werkzeug.security import generate_password_hash, check_password_hash
from models import db, Patient

auth = Blueprint('auth', __name__)

@auth.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    
    # Check if email already exists
    if Patient.query.filter_by(email=data['email']).first():
        return jsonify({'message': 'Email already registered'}), 409
    
    # Create new patient
    new_patient = Patient(
        name=data['name'],
        email=data['email'],
        password_hash=generate_password_hash(data['password']),
        age=data.get('age'),
        gender=data.get('gender'),
        blood_type=data.get('bloodType'),
        contact_number=data.get('contactNumber'),
        address=data.get('address'),
        emergency_contact=data.get('emergencyContact')
    )
    
    db.session.add(new_patient)
    db.session.commit()
    
    # Create access token
    access_token = create_access_token(identity=new_patient.id)
    
    return jsonify({
        'message': 'Registration successful',
        'access_token': access_token,
        'user': {
            'id': new_patient.id,
            'name': new_patient.name,
            'email': new_patient.email
        }
    }), 201

@auth.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    
    # Find patient by email
    patient = Patient.query.filter_by(email=data['email']).first()
    
    # Check if patient exists and password is correct
    if not patient or not check_password_hash(patient.password_hash, data['password']):
        return jsonify({'message': 'Invalid email or password'}), 401
    
    # Create access token
    access_token = create_access_token(identity=patient.id)
    
    return jsonify({
        'message': 'Login successful',
        'access_token': access_token,
        'user': {
            'id': patient.id,
            'name': patient.name,
            'email': patient.email
        }
    }), 200

@auth.route('/profile', methods=['GET'])
@jwt_required()
def profile():
    # Get current user ID from JWT
    current_user_id = get_jwt_identity()
    
    # Find patient by ID
    patient = Patient.query.get(current_user_id)
    
    if not patient:
        return jsonify({'message': 'User not found'}), 404
    
    # Return patient profile
    return jsonify({
        'id': patient.id,
        'name': patient.name,
        'email': patient.email,
        'age': patient.age,
        'gender': patient.gender,
        'bloodType': patient.blood_type,
        'contactNumber': patient.contact_number,
        'address': patient.address,
        'emergencyContact': patient.emergency_contact
    }), 200

@auth.route('/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    # Get current user ID from JWT
    current_user_id = get_jwt_identity()
    
    # Find patient by ID
    patient = Patient.query.get(current_user_id)
    
    if not patient:
        return jsonify({'message': 'User not found'}), 404
    
    # Update patient profile
    data = request.get_json()
    
    patient.name = data.get('name', patient.name)
    patient.age = data.get('age', patient.age)
    patient.gender = data.get('gender', patient.gender)
    patient.blood_type = data.get('bloodType', patient.blood_type)
    patient.contact_number = data.get('contactNumber', patient.contact_number)
    patient.address = data.get('address', patient.address)
    patient.emergency_contact = data.get('emergencyContact', patient.emergency_contact)
    
    db.session.commit()
    
    # Return updated patient profile
    return jsonify({
        'message': 'Profile updated successfully',
        'user': {
            'id': patient.id,
            'name': patient.name,
            'email': patient.email,
            'age': patient.age,
            'gender': patient.gender,
            'bloodType': patient.blood_type,
            'contactNumber': patient.contact_number,
            'address': patient.address,
            'emergencyContact': patient.emergency_contact
        }
    }), 200