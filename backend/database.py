from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
import os

MONGO_URI = os.getenv("MONGO_URI", "mongodb+srv://arshbir:arshbir123@arshbir.9pulohe.mongodb.net/?retryWrites=true&w=majority&appName=arshbir")
DB_NAME   = os.getenv("DB_NAME", "nova_db")

client = AsyncIOMotorClient(MONGO_URI)
db     = client[DB_NAME]

sessions_col = db["nova_sessions"]
messages_col = db["nova_messages"]
reports_col  = db["nova_reports"]

def str_id(doc: dict) -> dict:
    """Convert ObjectId _id to string for JSON serialisation."""
    if doc and "_id" in doc:
        doc["_id"] = str(doc["_id"])
    return doc
