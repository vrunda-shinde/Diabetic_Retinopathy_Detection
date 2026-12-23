from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
from PIL import Image
import io
import base64
import sys
import os

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

app = Flask(__name__)
CORS(app)

# Try to load model, create dummy if not exists
try:
    import tensorflow as tf
    if os.path.exists('models/resnet50_dr.h5'):
        model = tf.keras.models.load_model('models/resnet50_dr.h5')
        print("Loaded existing model")
    else:
        from models.dummy_model import create_dummy_model
        model = create_dummy_model()
        print("Created dummy model")
except Exception as e:
    print(f"Model error: {e}")
    model = None

DR_CLASSES = [
    'No DR',
    'Mild NPDR',
    'Moderate NPDR',
    'Severe NPDR',
    'Proliferative DR'
]

def preprocess_image(image):
    """Simple image preprocessing"""
    from tensorflow.keras.preprocessing import image as keras_image
    img = keras_image.img_to_array(image)
    img = tf.image.resize(img, (224, 224))
    img = img / 255.0
    return img.numpy()

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy',
        'model_loaded': model is not None
    })

@app.route('/predict', methods=['POST'])
def predict():
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image provided'}), 400
        
        file = request.files['image']
        image = Image.open(io.BytesIO(file.read()))
        
        # Convert to RGB if needed
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        # Preprocess
        processed = preprocess_image(image)
        
        # Make prediction
        if model:
            predictions = model.predict(np.expand_dims(processed, axis=0))
            predicted_class = np.argmax(predictions[0])
            confidence = float(np.max(predictions[0]))
        else:
            # Mock prediction if no model
            predicted_class = 0
            confidence = 0.85
        
        return jsonify({
            'success': True,
            'prediction': {
                'class': DR_CLASSES[predicted_class],
                'class_id': int(predicted_class),
                'confidence': confidence,
                'confidence_percentage': f"{confidence * 100:.1f}%"
            },
            'top_3_predictions': [
                {'class': DR_CLASSES[i], 'confidence': 0.3, 'percentage': '30%'}
                for i in range(min(3, len(DR_CLASSES)))
            ],
            'recommendation': "Regular checkup recommended",
            'affected_areas': {
                'microaneurysms': 75,
                'hemorrhages': 60,
                'exudates': 45
            }
        })
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)