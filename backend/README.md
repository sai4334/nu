# Nutri-Vitals Backend

This folder contains a Flask backend for the Nutri-Vitals application.

Quick start (development):

1. Create a virtualenv and install dependencies:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
```

2. Run the app:

```bash
export FLASK_APP=backend.app:app
export FLASK_ENV=development
flask run
```

The app exposes endpoints under `/auth`, `/sensor`, `/food`, `/family`, `/hardware`.

MongoDB
------
By default the backend expects a MongoDB instance at `mongodb://localhost:27017/nutri_vitals`.
Set `MONGO_URI` to override.

