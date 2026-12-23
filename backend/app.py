# app.py - Place this in backend folder
from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
import numpy as np
from PIL import Image
import io
import os
import cv2

app = Flask(__name__)
CORS(app)

# Load model
model_path = 'models/final_full_dataset_model.h5'
if os.path.exists(model_path):
    model = tf.keras.models.load_model(model_path)
    print("✅ Model loaded successfully!")
else:
    print(f"⚠️ Model not found at {model_path}")
    # Create dummy model
    from tensorflow.keras import layers, models
    model = models.Sequential([
        layers.Input(shape=(224, 224, 3)),
        layers.Conv2D(32, 3, activation='relu'),
        layers.GlobalAveragePooling2D(),
        layers.Dense(5, activation='softmax')
    ])
    print("⚠️ Using dummy model")

DR_CLASSES = ['No DR', 'Mild NPDR', 'Moderate NPDR', 'Severe NPDR', 'Proliferative DR']

def preprocess_image(image):
    """Preprocess image for model input"""
    # Convert to RGB
    if len(image.shape) == 2:
        image = cv2.cvtColor(image, cv2.COLOR_GRAY2RGB)
    elif image.shape[2] == 4:
        image = cv2.cvtColor(image, cv2.COLOR_RGBA2RGB)
    
    # Resize
    image = cv2.resize(image, (224, 224))
    
    # Normalize
    image = image / 255.0
    
    return image

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy',
        'model_loaded': os.path.exists(model_path)
    })

@app.route('/predict', methods=['POST'])
def predict():
    try:
        if 'image' not in request.files:
            return jsonify({'success': False, 'error': 'No image provided'}), 400
        
        file = request.files['image']
        image_bytes = file.read()
        image = Image.open(io.BytesIO(image_bytes))
        image = np.array(image)
        
        # Preprocess
        processed = preprocess_image(image)
        
        # Predict
        predictions = model.predict(np.expand_dims(processed, axis=0))
        predicted_class = np.argmax(predictions[0])
        confidence = float(np.max(predictions[0]))
        
        # Get top 3 predictions
        top_3_idx = np.argsort(predictions[0])[-3:][::-1]
        top_3_predictions = [
            {
                'class': DR_CLASSES[idx],
                'confidence': float(predictions[0][idx]),
                'percentage': f"{predictions[0][idx] * 100:.1f}%"
            }
            for idx in top_3_idx
        ]
        
        # Recommendations
        recommendations = {
            0: "✅ Regular eye checkup in 12 months",
            1: "⚠️ Schedule eye exam in 6 months",
            2: "🔴 Consult ophthalmologist within 3 months",
            3: "🚨 Urgent ophthalmologist referral needed",
            4: "🆘 Emergency ophthalmologist referral required"
        }
        
        # Affected areas (simulated)
        affected_areas = {
            'microaneurysms': min(95, int(confidence * 100 * (predicted_class / 4 + 0.2))),
            'hemorrhages': min(95, int(confidence * 80 * (predicted_class / 4 + 0.1))),
            'exudates': min(95, int(confidence * 60 * (predicted_class / 4)))
        }
        
        return jsonify({
            'success': True,
            'prediction': {
                'class': DR_CLASSES[predicted_class],
                'class_id': int(predicted_class),
                'confidence': confidence,
                'confidence_percentage': f"{confidence * 100:.1f}%"
            },
            'top_3_predictions': top_3_predictions,
            'recommendation': recommendations.get(predicted_class, "Consult doctor"),
            'affected_areas': affected_areas
        })
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

if __name__ == '__main__':
    print("\n" + "=" * 60)
    print("🩺 DIABETIC RETINOPATHY DETECTION API")
    print("=" * 60)
    print(f"📍 Server running at: http://localhost:5000")
    print(f"📊 Health check: http://localhost:5000/health")
    print(f"🎯 Prediction endpoint: POST http://localhost:5000/predict")
    print("=" * 60 + "\n")
    
    app.run(debug=True, host='0.0.0.0', port=5000)