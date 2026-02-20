from .auth import auth_bp
from .sensor import sensor_bp
from .food import food_bp
from .family import family_bp
from .hardware import hardware_bp
from .dashboard import dashboard_bp
from .rag import rag_bp

def register_routes(app):
    app.register_blueprint(auth_bp, url_prefix='/auth')
    app.register_blueprint(sensor_bp, url_prefix='/sensor')
    app.register_blueprint(food_bp, url_prefix='/food')
    app.register_blueprint(family_bp, url_prefix='/family')
    app.register_blueprint(hardware_bp, url_prefix='/hardware')
    app.register_blueprint(dashboard_bp, url_prefix='/dashboard')
    app.register_blueprint(rag_bp, url_prefix='/rag')
