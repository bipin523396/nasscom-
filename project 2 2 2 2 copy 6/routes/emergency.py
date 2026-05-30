from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Patient

emergency = Blueprint('emergency', __name__)

@emergency.route('/contacts', methods=['GET'])
@jwt_required()
def get_emergency_contacts():
    current_user_id = get_jwt_identity()
    
    # Get patient
    patient = Patient.query.get(current_user_id)
    
    if not patient:
        return jsonify({'message': 'User not found'}), 404
    
    # Return emergency contact
    return jsonify({
        'emergencyContact': patient.emergency_contact
    }), 200

@emergency.route('/contacts', methods=['PUT'])
@jwt_required()
def update_emergency_contacts():
    current_user_id = get_jwt_identity()
    data = request.get_json()
    
    # Get patient
    patient = Patient.query.get(current_user_id)
    
    if not patient:
        return jsonify({'message': 'User not found'}), 404
    
    # Update emergency contact
    patient.emergency_contact = data['emergencyContact']
    db.session.commit()
    
    return jsonify({
        'message': 'Emergency contact updated successfully',
        'emergencyContact': patient.emergency_contact
    }), 200

@emergency.route('/services', methods=['GET'])
def get_emergency_services():
    # Mock emergency services data
    emergency_services = [
        {
            'id': 1,
            'name': 'Ambulance Service',
            'phone': '911',
            'description': 'Emergency ambulance service for medical emergencies.'
        },
        {
            'id': 2,
            'name': 'Poison Control',
            'phone': '1-800-222-1222',
            'description': 'Poison control hotline for poison-related emergencies.'
        },
        {
            'id': 3,
            'name': 'Mental Health Crisis Line',
            'phone': '988',
            'description': 'Mental health crisis support and suicide prevention.'
        }
    ]
    
    return jsonify(emergency_services), 200