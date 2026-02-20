import os
from flask import Flask
from flask_jwt_extended import JWTManager
from flask_socketio import SocketIO

from .config import Config
from .db import init_db

socketio = SocketIO(async_mode='threading')

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Extensions
    jwt = JWTManager(app)
    init_db(app)
    socketio.init_app(app)

    # Register blueprints
    from .routes import register_routes
    register_routes(app)

    # Scheduler
    from .scheduler.scheduler import start_scheduler
    start_scheduler(app)

    return app

app = create_app()

if __name__ == '__main__':
    socketio.run(app, host=os.environ.get('FLASK_RUN_HOST', '0.0.0.0'), port=int(os.environ.get('PORT', 5000)))
