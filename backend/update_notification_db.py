
from app import app
from models import db

with app.app_context():
    db.create_all()
    print("Notification table created successfully!")
