# Stroke Length of Stay Prediction System

A Flask-based web application that predicts the Length of Stay (LOS) for ischemic stroke patients using XGBoost machine learning model, with MongoDB integration and SHAP explanations.

## Project Structure

```
myprojectpfa/
├── .venv/              # Virtual environment
├── saved_models/       # Trained model files
├── saved_data/        # Processed data
├── notebooks/         # Jupyter notebooks
├── routes/           # API routes
├── src/              # Source code
├── __pycache__/      # Python cache
├── app.py           # Main Flask application
├── config.py        # Configuration settings
├── models.py        # MongoDB models
├── utils.py         # Utility functions
├── requirements.txt # Python dependencies
└── README.md        # Project documentation
```

## Features

- Flask web application with RESTful API
- MongoDB database integration
- XGBoost machine learning model for LOS prediction
- SHAP (SHapley Additive exPlanations) for model interpretability
- Data preprocessing and validation
- Comprehensive error handling and logging

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd myprojectpfa
```

2. Create and activate virtual environment:
```bash
python -m venv .venv
.venv\Scripts\activate  # On Windows
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Set up environment variables:
Create a `.env` file with the following variables:
```
MONGODB_URI=your_mongodb_uri
MONGODB_DB=your_database_name
```

## Usage

1. Start the Flask application:
```bash
python app.py
```

2. The API will be available at `http://localhost:5000`

## API Endpoints

- `/predict` - POST endpoint for making predictions
  - Input: JSON containing patient data
  - Output: Prediction and SHAP explanation

## Model Features

The model uses the following features:
- Medical insurance
- Payment method
- Body Mass Index (BMI)
- Medical conditions (hypertension, diabetes, etc.)
- Admission scores (mRS, NIHSS)
- Demographic information (age, gender, etc.)
- Clinical indicators (critical status, operation)

## Data Validation

The system includes validation for:
- BMI (15-40)
- Age (18-100)
- mRS score (0-5)
- NIHSS score (0-42)

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a new Pull Request

## License

[Add your license information here]



🧠 Project Overview: Predicting Stroke Length of Stay with MLOps
This project is an end-to-end MLOps pipeline designed to predict the Length of Stay (LOS) of ischemic stroke patients in hospitals. Inspired by the research article “A study on predicting the length of hospital stay for Chinese patients with ischemic stroke using the XGBoost algorithm”, the system leverages structured electronic health record (EHR) data and machine learning (ML) to assist doctors and hospital administrators in decision-making, resource allocation, and clinical planning.

It implements a modular, scalable, and Dockerized MLOps pipeline with:

A React frontend for doctors and admins to interact with the system.

A Flask backend that handles data ingestion, training, predictions, and model versioning.

A MongoDB database for storing training data, model metadata, and predictions.

XGBoost for multi-class classification of LOS (1–7 days, 8–14 days, >14 days).

Automation tools such as Airflow for scheduled retraining and pipeline orchestration.

⚙️ Architecture Overview
bash
Copy
Edit
📂 patient-risk-analyzer/
├── backend/
│   ├── app.py                # Flask app entry
│   ├── routes/               # API routes: training, prediction, versioning
│   ├── models/               # Model training & evaluation logic (XGBoost)
│   ├── data/                 # Data loader and preprocessing scripts
│   ├── utils/                # Feature importance, visualization tools
│   └── requirements.txt      # Python dependencies
├── frontend/
│   └── src/                  # React components (form, dashboard, model list)
├── docker/
│   ├── Dockerfile            # Flask backend container
│   └── docker-compose.yml    # Services: frontend, backend, MongoDB
├── saved_models/            # Trained model binaries (joblib)
├── saved_data/              # Raw & processed training datasets
├── README.md                # This file
📊 Machine Learning Pipeline
🔹 Problem Framing
LOS is treated as a multi-class classification task.

Target classes: 1–7 days, 8–14 days, >14 days.

🔹 Data Pipeline
Data is preprocessed (null handling, normalization, deduplication).

Features include:

Demographics (age, sex, occupation)

Medical history (TIA, hypertension, diabetes, etc.)

Admission indicators (NIHSS, MRS, coma index)

Procedures (operation or not, respiratory infection)

🔹 Model Training
Uses XGBoost for prediction due to its high accuracy and scalability.

Applies 10-fold cross-validation.

Trains against baselines: Logistic Regression, Decision Trees, Naive Bayes, AdaBoost.

Evaluation metrics: Accuracy, Recall, F1-score.

🔹 Model Versioning
Models saved with metadata (version, score, training time, top features).

Versions are listed via /versions API.

Specific version prediction is enabled via /predict/<version>.

📈 Key Results
XGBoost achieved 89% accuracy, recall, and F1-score.

Most influential features:

Hemiplegia aphasia

NIHSS at admission

Modified Rankin Scale (MRS)

TIA presence

Operation status