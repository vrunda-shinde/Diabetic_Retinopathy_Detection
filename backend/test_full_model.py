# test_full_model.py
import tensorflow as tf
import numpy as np
from PIL import Image
import cv2
import os

# Load the new model
model = tf.keras.models.load_model('models/final_full_dataset_model.h5')
print("✅ Model loaded successfully!")

# Test with a sample validation image
val_dir = '../data/full_val/0_No_DR'
if os.path.exists(val_dir):
    test_img_path = os.path.join(val_dir, os.listdir(val_dir)[0])
    print(f"\nTesting with: {test_img_path}")
    
    # Load and preprocess image
    img = Image.open(test_img_path)
    img = np.array(img.resize((224, 224)))
    img = img / 255.0
    img = np.expand_dims(img, axis=0)
    
    # Predict
    predictions = model.predict(img)
    predicted_class = np.argmax(predictions[0])
    confidence = np.max(predictions[0])
    
    classes = ['No DR', 'Mild NPDR', 'Moderate NPDR', 'Severe NPDR', 'Proliferative DR']
    
    print(f"\n📊 Prediction Results:")
    print(f"   Predicted: {classes[predicted_class]}")
    print(f"   Confidence: {confidence*100:.2f}%")
    
    print(f"\n📈 All Class Probabilities:")
    for i, class_name in enumerate(classes):
        print(f"   {class_name}: {predictions[0][i]*100:.2f}%")
else:
    print("Validation directory not found")