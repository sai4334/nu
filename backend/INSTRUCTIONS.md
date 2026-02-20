# Flask Backend Implementation Instructions

The user wants to migrate the current Express/React app to a Python Flask backend while keeping the React frontend.

## Step 1: Backend Setup (backend/app.py)
- Initialize Flask app with CORS to allow requests from the Vite frontend (port 5000).
- Configure JWT authentication.
- Set up SQLAlchemy for database interactions.
- Integrate APScheduler for ML retraining every 6 hours.

## Step 2: Database Models (backend/models/)
Implement the following models using SQLAlchemy:
- **User**: id, name, age, region, email, password_hash, height, weight, family_group_id.
- **FamilyLink**: id, requester_id, linked_user_id, status.
- **SensorReading**: id, user_id, timestamp, heart_rate, spo2, motion, temperature.
- **FoodLog**: id, user_id, timestamp, method, food_name, quantity, protein, carbs, fat, calories.
- **HealthRisk**: id, user_id, risk_score, detected_at.

## Step 3: Sensor Integration (backend/hardware/sensor_stream.py)
- Create a `/sensor/stream` POST endpoint.
- Logic to smooth signals and detect patterns (steps, digestion, stress).
- Store readings in the database.

## Step 4: ML Models (backend/ml/)
- **Digestion Detection**: Use pulse patterns to detect eating. Trigger vibration motor via `/hardware/vibrate`.
- **Hydration Prediction**: Use temperature, activity, and HRV.
- **Risk Prediction**: Continuous incremental learning for cardiac/metabolic risks.

## Step 5: Features
- **Food Logging**: Integrate OpenFoodFacts API and manual entry.
- **Family Monitoring**: `/family/connect` and alerts for skipped meals.
- **Real-time Dashboard**: `/dashboard/live` with WebSockets for HR, steps, and scores.

## Step 6: Frontend Integration
- Update `client/src/lib/queryClient.ts` or individual components to point to the Flask API (typically port 5001 or similar).
- Ensure Replit Auth or JWT is handled correctly across the Python/JS boundary.
