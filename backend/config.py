import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    # Get MongoDB settings from environment variables
    MONGODB_URI = os.getenv('MONGODB_URI', 'mongodb://mongo:27017/medical_db')
    DB_NAME = os.getenv('DB_NAME', 'medical_db')
    MONGODB_DATA_DIR = os.getenv('MONGODB_DATA_DIR', '/data/db')
    
    MONGODB_SETTINGS = {
        "db": DB_NAME,
        "host": MONGODB_URI,
        "connect": True,
        "retryWrites": True,
        "w": "majority",
        "alias": "default"
    }

   # MODEL_PATH = "models/stroke_los_model.pkl"
    #SCALER_PATH = "models/stroke_scaler.pkl"
   # ENCODER_PATH = "models/stroke_encoders.pkl"
