from pymongo import MongoClient
from bson.objectid import ObjectId
from .config import Config

client = MongoClient(Config.MONGO_URI)
db = client.get_default_database()

def oid(id_str):
    try:
        return ObjectId(id_str)
    except Exception:
        return None

def get_collection(name):
    return db[name]
