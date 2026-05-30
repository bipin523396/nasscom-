from flask import Flask, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_socketio import SocketIO
import os
from datetime import timedelta

# Import models first to initialize db
from models import db

app = Flask(__name__)

# Configuration
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'your-secret-key-change-in-production')
app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get('DATABASE_URL', 'sqlite:///healthcare.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = os.environ.get('JWT_SECRET_KEY', 'jwt-secret-change-in-production')
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=24)

db.init_app(app)
CORS(app, supports_credentials=True)
jwt = JWTManager(app)
socketio = SocketIO(app, cors_allowed_origins="*")

# Import and register blueprints
from routes.auth import auth
from routes.medical import medical
from routes.emergency import emergency

app.register_blueprint(auth, url_prefix='/api/auth')
app.register_blueprint(medical, url_prefix='/api/medical')
app.register_blueprint(emergency, url_prefix='/api/emergency')

@app.route('/')
def health_check():
    return jsonify({'status': 'Healthcare Platform API is running'})

@app.route('/api/health')
def api_health():
    return jsonify({'status': 'API is healthy'})

# Create tables
with app.app_context():
    db.create_all()

if __name__ == '__main__':
    socketio.run(app, debug=True, host='0.0.0.0', port=5001)
