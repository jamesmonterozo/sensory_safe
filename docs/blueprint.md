# **App Name**: SensorySafe

## Core Features:

- Camera Capture: Capture photo and short video clips using the device camera.
- Image/Video Analysis: Send the captured image or video to the backend for analysis of sensory overload risk factors (brightness, crowd count, motion, clutter, saturation).
- Sensory Overload Prediction: Receive and display the sensory overload score (0-10) and label (low/moderate/high/risk) from the backend.
- Low-Stimulus UI: Provide a user interface designed to be accessible and minimize sensory input (e.g., reduced colors, clear layout).
- Feedback Collection: Allow users to provide feedback on the accuracy of the prediction.
- Bayesian Model Update: Update the sensory overload prediction model weights using online Bayesian updates based on user feedback, leveraging the user's prior interactions as a tool for adaptation and accuracy.
- On-Device Inference Fallback: Run TFLite models for feature extraction, leveraging cloud as a tool.

## Style Guidelines:

- Primary color: Soft blue (#A0CFEC), providing a calming and neutral base for the UI. 
- Background color: Very light blue (#F0FAFF), creating a sense of openness and reducing visual stress.
- Accent color: Muted orange (#E5B77F), used sparingly for important actions and feedback.
- Body and headline font: 'Inter', a grotesque-style sans-serif with a modern look, is for headlines or body text.
- Simple, clear icons for navigation and feedback to minimize visual clutter.
- Clean, minimalist layout with generous spacing to reduce visual density.
- Subtle, non-distracting animations for transitions and feedback.