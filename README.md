# 🩺 AI-Powered Diabetic Retinopathy Detection System

[![Python](https://img.shields.io/badge/Python-3.11-blue.svg)](https://www.python.org/)
[![TensorFlow](https://img.shields.io/badge/TensorFlow-2.13-orange.svg)](https://www.tensorflow.org/)
[![React](https://img.shields.io/badge/React-18.2-blue.svg)](https://reactjs.org/)
[![Flask](https://img.shields.io/badge/Flask-2.3-green.svg)](https://flask.palletsprojects.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## 📋 Overview

An end-to-end deep learning web application (**RetinaAI Pro**) for detecting and classifying **Diabetic Retinopathy (DR)** from retinal fundus images into 5 clinical stages, with a Flask inference API and an interactive React dashboard.

### Key Features

- **5-Stage DR Classification**:
  - `0` — No DR
  - `1` — Mild NPDR
  - `2` — Moderate NPDR
  - `3` — Severe NPDR
  - `4` — Proliferative DR
- **Interactive Web Dashboard**: Upload retinal fundus images, view confidence scores, top-3 stage probabilities, and clinical follow-up recommendations.
- **Analytics & Stage Guide**: Built-in analytics dashboard (`Recharts`) and educational DR stage reference guide.
- **PDF Report Generation**: Export clinical-style prediction reports using `jsPDF` and `html2canvas`.
- **Prediction History**: Client-side history tracking via `localStorage`.
- **Docker Support**: Ready-to-use `Dockerfile`s and `docker-compose.yml` for containerized deployment.

---

## 🏗️ System Architecture

```
diabetic-retinopathy-detection/
├── backend/
│   ├── app.py                  # Flask REST API (/health, /predict)
│   ├── simple_app.py           # Lightweight Flask app variant
│   ├── train.py / train_full.py# Model training scripts
│   ├── evaluate_accuracy.py    # Model evaluation & metrics generation
│   ├── preprocessing/          # Image preprocessing utilities
│   ├── model/                  # Model architecture definitions
│   ├── models/                 # Trained .h5 weights (e.g., final_full_dataset_model.h5)
│   ├── utils/                  # Grad-CAM & helper utilities
│   └── requirements.txt        # Backend-specific Python dependencies
├── frontend/
│   ├── src/
│   │   ├── App.jsx             # Main React application & navigation
│   │   └── components/         # Upload, Results, Analytics, History, Guide, PDFReceipt
│   ├── package.json            # Frontend dependencies & Vite scripts
│   └── vite.config.js          # Vite dev server configuration
├── docker/
│   ├── Dockerfile.backend      # Backend container definition
│   ├── Dockerfile.frontend     # Frontend container definition
│   └── docker-compose.yml      # Multi-service orchestration
├── notebooks/
│   └── dr_analysis.ipynb       # Exploratory data analysis & experiments
├── requirements.txt            # Full Python dependencies
└── run_local.bat               # Windows helper script to launch backend & frontend
```

---

## 🛠️ Tech Stack

- **Backend**: Python 3.11, Flask 2.3.3, Flask-CORS, TensorFlow 2.13.0, Keras 2.13.1, OpenCV, Pillow, NumPy
- **Frontend**: React 18.2, Vite 8, Tailwind CSS, Framer Motion, Recharts, Axios, jsPDF, Lucide React
- **DevOps**: Docker, Docker Compose

---

## 🚀 Getting Started

### Prerequisites

- **Python**: `3.11`
- **Node.js**: `20.19+` or `22.12+` (required by Vite)

### 1. Clone the Repository

```bash
git clone https://github.com/vrunda-shinde/Diabetic_Retinopathy_Detection.git
cd Diabetic_Retinopathy_Detection
```

### 2. Backend Setup (Flask + TensorFlow)

```bash
# Create and activate a virtual environment
python -m venv dr_env

# Windows (PowerShell)
.\dr_env\Scripts\Activate.ps1

# macOS / Linux
# source dr_env/bin/activate

# Install dependencies
pip install -r backend/requirements.txt

# Start the Flask API server
cd backend
python app.py
```

The backend will start at `http://localhost:5000`.
*(Make sure `backend/models/final_full_dataset_model.h5` is present; otherwise `app.py` falls back to a dummy model.)*

### 3. Frontend Setup (React + Vite)

Open a new terminal in the project root:

```bash
cd frontend
npm install
npm run dev
```

The frontend will start at `http://localhost:5173`.

### 4. Run with Docker (Optional)

```bash
docker compose -f docker/docker-compose.yml up --build
```

- Backend: `http://localhost:5000`
- Frontend: `http://localhost:3000`

---

## 📡 API Reference

### `GET /health`
Returns server health and whether the trained model is loaded.

```json
{
  "status": "healthy",
  "model_loaded": true
}
```

### `POST /predict`
Accepts a `multipart/form-data` request with an `image` file field and returns the predicted DR stage, confidence score, top-3 predictions, clinical recommendation, and affected area estimates.

```bash
curl -X POST http://localhost:5000/predict -F "image=@path/to/retinal_image.png"
```

---
