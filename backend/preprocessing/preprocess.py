import cv2
import numpy as np
from tensorflow.keras.preprocessing.image import ImageDataGenerator

class DRPreprocessor:
    def __init__(self, target_size=(224, 224)):
        self.target_size = target_size
    
    def preprocess_image(self, image_path):
        """Load and preprocess single image"""
        # Read image
        img = cv2.imread(image_path)
        img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        
        # Resize
        img = cv2.resize(img, self.target_size)
        
        # Normalize
        img = img / 255.0
        
        # CLAHE for contrast enhancement
        lab = cv2.cvtColor((img * 255).astype(np.uint8), cv2.COLOR_RGB2LAB)
        lab[:,:,0] = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8,8)).apply(lab[:,:,0])
        img = cv2.cvtColor(lab, cv2.COLOR_LAB2RGB) / 255.0
        
        # Remove noise
        img = cv2.medianBlur((img * 255).astype(np.uint8), 3) / 255.0
        
        return img
    
    def get_data_generators(self, train_dir, val_dir):
        """Create data generators with augmentation"""
        train_datagen = ImageDataGenerator(
            rotation_range=360,
            width_shift_range=0.2,
            height_shift_range=0.2,
            shear_range=0.2,
            zoom_range=0.2,
            horizontal_flip=True,
            vertical_flip=True,
            fill_mode='nearest'
        )
        
        val_datagen = ImageDataGenerator()
        
        train_generator = train_datagen.flow_from_directory(
            train_dir,
            target_size=self.target_size,
            batch_size=32,
            class_mode='categorical'
        )
        
        val_generator = val_datagen.flow_from_directory(
            val_dir,
            target_size=self.target_size,
            batch_size=32,
            class_mode='categorical'
        )
        
        return train_generator, val_generator