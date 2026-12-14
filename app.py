
from flask import Flask, jsonify, request, send_from_directory
import firebase_admin
from firebase_admin import credentials, firestore
import os

app = Flask(__name__, static_folder=".", static_url_path="")

# Firebase connection
KEY_FILE = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "serviceAccountKey.json"
)

if not firebase_admin._apps:
    credentials_obj = credentials.Certificate(KEY_FILE)
    firebase_admin.initialize_app(credentials_obj)

db = firestore.client()

# Main page
@app.route("/")
def home():
    return send_from_directory(".", "index.html")


# Backend health check
@app.route("/api/health")
def health():
    return jsonify({
        "status": "success",
        "message": "Best Path backend is running!"
    })


# Sync all application data to Firebase
@app.route("/api/sync", methods=["POST"])
def sync_data():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"status": "error"}), 400

    try:
        db.collection("best_path_students").document(
            "demo_student"
        ).set(data, merge=True)

        return jsonify({"status": "success"})

    except Exception as error:
        print("Firebase error:", error)
        return jsonify({
            "status": "error",
            "message": "Cloud synchronization failed."
        }), 500


# Retrieve application data from Firebase
@app.route("/api/data", methods=["GET"])
def get_data():
    try:
        document = db.collection(
            "best_path_students"
        ).document("demo_student").get()

        if document.exists:
            return jsonify(document.to_dict())

        return jsonify({})

    except Exception as error:
        print("Firebase error:", error)
        return jsonify({
            "status": "error",
            "message": "Unable to retrieve cloud data."
        }), 500



@app.route("/api/mentor", methods=["POST"])
def ai_mentor():
    data = request.get_json(silent=True) or {}
    message = str(data.get("message", "")).strip()
    context = data.get("context", {})

    if not message:
        return jsonify({
            "status": "error",
            "message": "Please enter a question."
        }), 400

    if not isinstance(context, dict):
        context = {}

    try:
        prompt = f"""
        You are Best Path, a helpful student career mentor.
        Give practical, personalized advice.
        Student information: {context}
        Student question: {message}
        """

        response = gemini_client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt
        )

        if response.text:
            return jsonify({
                "status": "success",
                "mode": "gemini",
                "reply": response.text
            })

    except Exception as exc:
        print("Gemini unavailable:", repr(exc), flush=True)

    # Local fallback so the mentor remains usable
    reply = (
        "Here is some guidance from Best Path!\n\n"
        "1. Identify the career that interests you most.\n"
        "2. List the technical and communication skills it requires.\n"
        "3. Choose one skill to improve this week.\n"
        "4. Build a small project to demonstrate that skill.\n"
        "5. Add your project and achievements to your Skill Passport.\n\n"
        "Your question was: " + message +
        "\n\nShare your education, interests and current skills "
        "for more personalized guidance."
    )

    return jsonify({
        "status": "success",
        "mode": "fallback",
        "reply": reply
    })

if __name__ == "__main__":
    app.run(debug=True, port=5000)



from google import genai
from dotenv import load_dotenv
# Load Gemini API key from .env
load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise ValueError("Gemini API key not found in .env")

gemini_client = genai.Client(api_key=GEMINI_API_KEY)