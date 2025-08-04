from flask import Flask, jsonify, request
from flask_mongoengine import MongoEngine
from mongoengine import disconnect, connect
from config import Config
from routes.predict import predict_bp
from routes.train import train_bp
from routes.data_info import data_info_bp
from flask_cors import CORS
import logging
import os
from dotenv import load_dotenv
import pymongo

# Load environment variables
load_dotenv()

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)

# Load configurations from config.py
app.config.from_object(Config)

# Initialize MongoDB connection
try:
    # Try to connect to MongoDB using pymongo first
    client = pymongo.MongoClient(Config.MONGODB_URI)
    client.server_info()  # This will raise an exception if connection fails
    logger.info("Successfully connected to MongoDB using pymongo")
    
    # If pymongo connection succeeds, initialize MongoEngine
    db = MongoEngine(app)
    logger.info("Successfully initialized MongoEngine")
except Exception as e:
    logger.error(f"Failed to connect to MongoDB: {str(e)}")
    # Create a dummy MongoEngine instance to prevent errors
    db = MongoEngine()
    logger.warning("Using dummy MongoEngine instance")

# Enable CORS (important for frontend integration)
CORS(app)

# Register routes with explicit URL prefixes
app.register_blueprint(predict_bp, url_prefix='/api')
app.register_blueprint(train_bp, url_prefix='/api')
app.register_blueprint(data_info_bp, url_prefix='/api')

# Add a test route
@app.route('/')
def home():
    return jsonify({
        "status": "success",
        "message": "API is running",
        "available_routes": [
            "/api/predict/<version>",
            "/api/data/overview",
            "/api/data/features",
            "/api/data/models"
        ]
    })

# Add a debug route to check MongoDB connection
@app.route('/debug/mongodb')
def debug_mongodb():
    try:
        # Try to connect to MongoDB using pymongo
        client = pymongo.MongoClient(Config.MONGODB_URI)
        client.server_info()  # This will raise an exception if connection fails
        
        # Get database and collections
        db_name = Config.DB_NAME
        db = client[db_name]
        collections = db.list_collection_names()
        
        return jsonify({
            "status": "success",
            "message": "MongoDB connection successful",
            "collections": collections,
            "connection_string": Config.MONGODB_URI
        })
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": f"MongoDB connection failed: {str(e)}",
            "connection_string": Config.MONGODB_URI
        }), 500

# Add a debug route to check environment variables
@app.route('/debug/env')
def debug_env():
    return jsonify({
        "status": "success",
        "message": "Environment variables",
        "MONGODB_URI": os.getenv('MONGODB_URI'),
        "DB_NAME": os.getenv('DB_NAME'),
        "COLLECTION_NAME": os.getenv('COLLECTION_NAME')
    })

# Add error handlers
@app.errorhandler(404)
def not_found(error):
    return jsonify({
        "status": "error",
        "message": "The requested URL was not found on the server",
        "requested_url": request.url,
        "available_routes": [
            "/api/predict/<version>",
            "/api/data/overview",
            "/api/data/features",
            "/api/data/models"
        ]
    }), 404

def init_db():
    with app.app_context():
        try:
            # Try to connect to MongoDB using pymongo
            client = pymongo.MongoClient(Config.MONGODB_URI)
            client.server_info()  # This will raise an exception if connection fails
            logger.info("Successfully connected to MongoDB")
            
            # Get database and collections
            db_name = Config.DB_NAME
            db = client[db_name]
            collection_names = db.list_collection_names()
            logger.info(f"Available collections: {collection_names}")
            
            if 'MOESM1_ESM' in collection_names:
                count = db['MOESM1_ESM'].count_documents({})
                logger.info(f"Found {count} documents in MOESM1_ESM collection")
            else:
                logger.warning("MOESM1_ESM collection not found")
                
        except Exception as e:
            logger.error(f"Failed to connect to MongoDB: {str(e)}")
            logger.warning("Continuing without MongoDB connection")

if __name__ == "__main__":
    init_db()
    # Print all registered routes
    print("\nRegistered Routes:")
    for rule in app.url_map.iter_rules():
        print(f"{rule.endpoint}: {rule.methods} {rule}")
    print("\nStarting server...")
    app.run(debug=True, host='0.0.0.0', port=5000)
