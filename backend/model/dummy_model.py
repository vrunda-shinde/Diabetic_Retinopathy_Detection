import numpy as np
import tensorflow as tf
from tensorflow.keras import layers, models

def create_dummy_model():
    """Create a simple model for testing"""
    model = models.Sequential([
        layers.Input(shape=(224, 224, 3)),
        layers.Conv2D(32, 3, activation='relu'),
        layers.MaxPooling2D(),
        layers.Conv2D(64, 3, activation='relu'),
        layers.MaxPooling2D(),
        layers.Conv2D(128, 3, activation='relu'),
        layers.MaxPooling2D(),
        layers.Flatten(),
        layers.Dense(256, activation='relu'),
        layers.Dropout(0.5),
        layers.Dense(5, activation='softmax')
    ])
    
    model.compile(
        optimizer='adam',
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )
    
    return model

# Create and save the model
if __name__ == "__main__":
    model = create_dummy_model()
    
    # Save in both formats
    model.save('resnet50_dr.h5')
    model.save('resnet50_dr.keras')
    
    print("Dummy model created successfully!")