import cv2
import numpy as np
import tensorflow as tf
import matplotlib.pyplot as plt

class GradCAM:
    def __init__(self, model, layer_name=None):
        self.model = model
        self.layer_name = layer_name or self._find_last_conv_layer()
        
    def _find_last_conv_layer(self):
        """Find the last convolutional layer"""
        for layer in reversed(self.model.layers):
            if isinstance(layer, tf.keras.layers.Conv2D):
                return layer.name
        raise ValueError("No convolutional layer found")
    
    def compute_heatmap(self, image, class_idx):
        """Compute Grad-CAM heatmap"""
        # Create gradient model
        grad_model = tf.keras.models.Model(
            [self.model.inputs],
            [self.model.get_layer(self.layer_name).output, self.model.output]
        )
        
        with tf.GradientTape() as tape:
            conv_output, predictions = grad_model(np.expand_dims(image, axis=0))
            loss = predictions[:, class_idx]
        
        # Compute gradients
        grads = tape.gradient(loss, conv_output)
        
        # Global average pooling
        pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))
        
        # Weight the conv output
        conv_output = conv_output[0]
        heatmap = conv_output @ pooled_grads[..., tf.newaxis]
        heatmap = tf.squeeze(heatmap)
        
        # ReLU activation
        heatmap = np.maximum(heatmap, 0)
        
        # Normalize
        heatmap /= np.max(heatmap)
        
        return heatmap.numpy()
    
    def overlay_heatmap(self, image, heatmap, alpha=0.4):
        """Overlay heatmap on original image"""
        # Resize heatmap
        heatmap = cv2.resize(heatmap, (image.shape[1], image.shape[0]))
        
        # Convert to RGB
        heatmap = np.uint8(255 * heatmap)
        heatmap = cv2.applyColorMap(heatmap, cv2.COLORMAP_JET)
        
        # Overlay
        superimposed_img = cv2.addWeighted(
            np.uint8(image * 255), 
            1 - alpha, 
            heatmap, 
            alpha, 
            0
        )
        
        return superimposed_img / 255.0
    
    def generate_explanation(self, image, predicted_class):
        """Generate complete explanation with heatmap"""
        heatmap = self.compute_heatmap(image, predicted_class)
        overlay = self.overlay_heatmap(image, heatmap)
        
        return {
            'heatmap': heatmap,
            'overlay': overlay,
            'affected_areas': self._identify_affected_areas(heatmap)
        }
    
    def _identify_affected_areas(self, heatmap):
        """Identify which retinal areas are affected"""
        areas = {
            'microaneurysms': np.percentile(heatmap, 90),
            'hemorrhages': np.percentile(heatmap, 85),
            'exudates': np.percentile(heatmap, 80)
        }
        return areas