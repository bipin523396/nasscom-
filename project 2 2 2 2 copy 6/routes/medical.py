from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Patient, Doctor, Appointment, MedicalRecord, Prescription
from datetime import datetime

medical = Blueprint('medical', __name__)

# Doctor routes
@medical.route('/doctors', methods=['GET'])
def get_doctors():
    doctors = Doctor.query.filter_by(isActive=True).all()
    
    result = []
    for doctor in doctors:
        result.append({
            'id': doctor.id,
            'name': doctor.name,
            'specialty': doctor.specialty,
            'imageUrl': doctor.imageUrl,
            'availableDates': doctor.availableDates,
            'qualifications': doctor.qualifications,
            'experience': doctor.experience,
            'languages': doctor.languages,
            'bio': doctor.bio,
            'rating': doctor.rating,
            'consultationTypes': doctor.consultationTypes,
            'fees': doctor.fees
        })
    
    return jsonify(result), 200

@medical.route('/doctors/<int:doctor_id>', methods=['GET'])
def get_doctor(doctor_id):
    doctor = Doctor.query.get(doctor_id)
    
    if not doctor:
        return jsonify({'message': 'Doctor not found'}), 404
    
    return jsonify({
        'id': doctor.id,
        'name': doctor.name,
        'email': doctor.email,
        'phone': doctor.phone,
        'specialty': doctor.specialty,
        'imageUrl': doctor.imageUrl,
        'availableDates': doctor.availableDates,
        'qualifications': doctor.qualifications,
        'experience': doctor.experience,
        'languages': doctor.languages,
        'bio': doctor.bio,
        'rating': doctor.rating,
        'consultationTypes': doctor.consultationTypes,
        'fees': doctor.fees
    }), 200

# Appointment routes
@medical.route('/appointments', methods=['POST'])
@jwt_required()
def create_appointment():
    current_user_id = get_jwt_identity()
    data = request.get_json()
    
    # Create new appointment
    new_appointment = Appointment(
        patient_id=current_user_id,
        doctor_id=data['doctorId'],
        date=datetime.strptime(data['date'], '%Y-%m-%d').date(),
        time=data['time'],
        status='scheduled',
        type=data['type'],
        notes=data.get('notes', '')
    )
    
    db.session.add(new_appointment)
    db.session.commit()
    
    return jsonify({
        'message': 'Appointment scheduled successfully',
        'appointment': {
            'id': new_appointment.id,
            'doctorId': new_appointment.doctor_id,
            'date': new_appointment.date.strftime('%Y-%m-%d'),
            'time': new_appointment.time,
            'status': new_appointment.status,
            'type': new_appointment.type
        }
    }), 201

@medical.route('/appointments', methods=['GET'])
@jwt_required()
def get_appointments():
    current_user_id = get_jwt_identity()
    
    # Get all appointments for the current user
    appointments = Appointment.query.filter_by(patient_id=current_user_id).all()
    
    result = []
    for appointment in appointments:
        doctor = Doctor.query.get(appointment.doctor_id)
        
        result.append({
            'id': appointment.id,
            'doctorId': appointment.doctor_id,
            'doctorName': doctor.name if doctor else 'Unknown',
            'doctorSpecialty': doctor.specialty if doctor else 'Unknown',
            'date': appointment.date.strftime('%Y-%m-%d'),
            'time': appointment.time,
            'status': appointment.status,
            'type': appointment.type,
            'notes': appointment.notes
        })
    
    return jsonify(result), 200

# Medical records routes
@medical.route('/records', methods=['GET'])
@jwt_required()
def get_medical_records():
    current_user_id = get_jwt_identity()
    
    # Get all medical records for the current user
    records = MedicalRecord.query.filter_by(patient_id=current_user_id).all()
    
    result = []
    for record in records:
        result.append({
            'id': record.id,
            'date': record.date.strftime('%Y-%m-%d %H:%M'),
            'doctor': record.doctor,
            'diagnosis': record.diagnosis,
            'notes': record.notes
        })
    
    return jsonify(result), 200

# Prescription routes
@medical.route('/prescriptions', methods=['GET'])
@jwt_required()
def get_prescriptions():
    current_user_id = get_jwt_identity()
    
    # Get all prescriptions for the current user
    prescriptions = Prescription.query.filter_by(patient_id=current_user_id).all()
    
    result = []
    for prescription in prescriptions:
        result.append({
            'id': prescription.id,
            'name': prescription.name,
            'dosage': prescription.dosage,
            'frequency': prescription.frequency,
            'startDate': prescription.start_date.strftime('%Y-%m-%d'),
            'endDate': prescription.end_date.strftime('%Y-%m-%d') if prescription.end_date else None,
            'doctor': prescription.doctor,
            'refillsLeft': prescription.refills_left
        })
    
    return jsonify(result), 200