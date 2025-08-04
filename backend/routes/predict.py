from flask import Blueprint, request, jsonify
import numpy as np
from utils import preprocess_input, explain_prediction, set_model
from models.patients import Patient
from models.model_metadata import ModelMetadata
import joblib
import os
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

predict_bp = Blueprint("predict", __name__)

def convert_to_serializable(obj):
    """Convert numpy types to Python native types for JSON serialization."""
    if isinstance(obj, np.integer):
        return int(obj)
    elif isinstance(obj, np.floating):
        return float(obj)
    elif isinstance(obj, np.ndarray):
        return obj.tolist()
    elif isinstance(obj, dict):
        return {key: convert_to_serializable(value) for key, value in obj.items()}
    elif isinstance(obj, list):
        return [convert_to_serializable(item) for item in obj]
    return obj

@predict_bp.route('/predict/<version>', methods=['POST'])
def predict(version):
    """Make a prediction for a single patient."""
    try:
        logger.info(f"🔄 Received prediction request for model version: {version}")
        
        # Validate request data
        data = request.get_json()
        if not data:
            return jsonify({"error": "No patient data provided"}), 400
            
        logger.info(f"📥 Input data: {data}")

        # Step 1: Fetch model metadata
        try:
            model_metadata = ModelMetadata.objects(version=version).first()
            if not model_metadata:
                return jsonify({
                    "status": "error",
                    "message": f"Model version {version} not found",
                    "available_versions": [m.version for m in ModelMetadata.objects.only('version')]
                }), 404
        except Exception as e:
            logger.error(f"Error accessing model metadata: {str(e)}")
            return jsonify({
                "status": "error",
                "message": "Error accessing model metadata",
                "error": str(e)
            }), 500

        # Step 2: Validate input features
        required_features = model_metadata.selected_features
        missing_features = [feature for feature in required_features if feature not in data]
        if missing_features:
            return jsonify({
                "status": "error",
                "message": "Missing required features",
                "missing_features": missing_features,
                "required_features": required_features
            }), 400

        # Step 3: Load model
        model_path = os.path.join(model_metadata.saved_to, 'best_xgboost_model.pkl')
        if not os.path.exists(model_path):
            return jsonify({
                "status": "error",
                "message": f"Model file not found at {model_path}"
            }), 404
            
        try:
            set_model(model_path)
            logger.info("✅ Model loaded successfully")
        except Exception as e:
            logger.error(f"❌ Error loading model: {str(e)}")
            return jsonify({
                "status": "error",
                "message": f"Failed to load model: {str(e)}"
            }), 500

        # Step 4: Preprocess input
        try:
            processed_data = preprocess_input(data, selected_features=required_features)
            logger.info("✅ Data preprocessed successfully")
        except ValueError as e:
            logger.error(f"❌ Validation error: {str(e)}")
            return jsonify({
                "status": "error",
                "message": str(e)
            }), 400
        except Exception as e:
            logger.error(f"❌ Preprocessing error: {str(e)}")
            return jsonify({
                "status": "error",
                "message": f"Error preprocessing data: {str(e)}"
            }), 500

        # Step 5: Make prediction
        from utils import model
        try:
            prediction = model.predict(processed_data)
            probabilities = model.predict_proba(processed_data)
            logger.info(f"✅ Prediction generated: {prediction[0]}")
        except Exception as e:
            logger.error(f"❌ Prediction error: {str(e)}")
            return jsonify({
                "status": "error",
                "message": f"Error making prediction: {str(e)}"
            }), 500

        # Step 6: Generate explanation
        try:
            explanation = explain_prediction(processed_data)
            logger.info("✅ Explanation generated")
        except Exception as e:
            logger.error(f"❌ Explanation error: {str(e)}")
            explanation = {
                "error": str(e),
                "feature_importance": {},
                "shap_values": []
            }

        # Map prediction class to label
        class_labels = {
            0: "Short Stay (0-7 days)",
            1: "Medium Stay (8-14 days)",
            2: "Long Stay (15+ days)"
        }

        # Prepare response
        result = {
            "status": "success",
            "prediction": {
                "class": int(prediction[0]),
                "class_label": class_labels[int(prediction[0])],
                "probabilities": {
                    "short_stay": float(probabilities[0][0]),
                    "medium_stay": float(probabilities[0][1]),
                    "long_stay": float(probabilities[0][2])
                }
            },
            "features_used": required_features,
            "explanation": explanation,
            "model_version": version,
            "model_metadata": {
                "trained_on": model_metadata.trained_on.isoformat(),
                "metrics": model_metadata.metrics,
                "training_duration": model_metadata.training_duration
            }
        }

        logger.info("✅ Request completed successfully")
        return jsonify(result)

    except Exception as e:
        logger.error(f"❌ Unexpected error: {str(e)}")
        return jsonify({
            "status": "error",
            "message": f"Unexpected error: {str(e)}"
        }), 500

