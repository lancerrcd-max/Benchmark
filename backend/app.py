from dotenv import load_dotenv
load_dotenv()

from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager

from config import Config
from models import db


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    db.init_app(app)
    JWTManager(app)
    CORS(app, origins=app.config["CORS_ORIGINS"], supports_credentials=True)

    from routes.auth import auth_bp
    from routes.products import products_bp
    from routes.images import images_bp
    from routes.activity import activity_bp
    from routes.benchmark import benchmark_bp
    from routes.customer_auth import customer_auth_bp
    from routes.wishlist import wishlist_bp
    from routes.orders import orders_bp
    from routes.payments import payments_bp
    from routes.ai import ai_bp
    from routes.prebuilds import prebuilds_bp

    app.register_blueprint(auth_bp)
    app.register_blueprint(products_bp)
    app.register_blueprint(images_bp)
    app.register_blueprint(activity_bp)
    app.register_blueprint(benchmark_bp)
    app.register_blueprint(customer_auth_bp)
    app.register_blueprint(wishlist_bp)
    app.register_blueprint(orders_bp)
    app.register_blueprint(payments_bp)
    app.register_blueprint(ai_bp)
    app.register_blueprint(prebuilds_bp)

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok"})

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
