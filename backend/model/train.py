import tensorflow as tf
from model import DRModel
from preprocessing.preprocess import DRPreprocessor
import matplotlib.pyplot as plt
import numpy as np

def train_model():
    # Initialize components
    preprocessor = DRPreprocessor()
    model_builder = DRModel()
    
    # Build model
    model = model_builder.build_efficientnet_model()
    model_builder.compile_model()
    
    # Load data
    train_gen, val_gen = preprocessor.get_data_generators(
        'data/train',
        'data/val'
    )
    
    # Train
    history = model.fit(
        train_gen,
        validation_data=val_gen,
        epochs=50,
        callbacks=model_builder.get_callbacks(),
        verbose=1
    )
    
    # Save model
    model.save('models/resnet50_dr.h5')
    
    # Plot training history
    plot_training_history(history)
    
    return model, history

def plot_training_history(history):
    fig, axes = plt.subplots(1, 2, figsize=(12, 4))
    
    # Accuracy
    axes[0].plot(history.history['accuracy'], label='Train')
    axes[0].plot(history.history['val_accuracy'], label='Validation')
    axes[0].set_title('Model Accuracy')
    axes[0].set_xlabel('Epoch')
    axes[0].set_ylabel('Accuracy')
    axes[0].legend()
    
    # Loss
    axes[1].plot(history.history['loss'], label='Train')
    axes[1].plot(history.history['val_loss'], label='Validation')
    axes[1].set_title('Model Loss')
    axes[1].set_xlabel('Epoch')
    axes[1].set_ylabel('Loss')
    axes[1].legend()
    
    plt.savefig('training_history.png')
    plt.show()

if __name__ == "__main__":
    train_model()