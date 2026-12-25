
from flask import Flask, render_template, request, jsonify
import joblib
import os

app = Flask(__name__)

# ==========================================
# LOAD MODEL
# ==========================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "model")

model = joblib.load(
    os.path.join(MODEL_DIR, "naive_bayes_model.pkl")
)

vectorizer = joblib.load(
    os.path.join(MODEL_DIR, "count_vectorizer.pkl")
)


# ==========================================
# DASHBOARD
# ==========================================

@app.route("/")
def index():
    return render_template("index.html")


# ==========================================
# SMS PREDICTION
# ==========================================

@app.route("/predict", methods=["POST"])
def predict():

    try:
        data = request.get_json()

        if not data or "message" not in data:
            return jsonify({
                "error": "Pesan SMS tidak boleh kosong."
            }), 400

        message = data["message"].strip()

        if not message:
            return jsonify({
                "error": "Pesan SMS tidak boleh kosong."
            }), 400

        # Transformasi pesan menggunakan CountVectorizer
        message_vector = vectorizer.transform([message])

        # Prediksi kelas
        prediction = int(model.predict(message_vector)[0])

        # Prediksi probabilitas
        probabilities = model.predict_proba(message_vector)[0]

        # Mengambil probabilitas masing-masing kelas
        class_index = list(model.classes_)

        ham_probability = float(
            probabilities[class_index.index(0)]
        )

        spam_probability = float(
            probabilities[class_index.index(1)]
        )

        label = "Spam" if prediction == 1 else "Ham"

        return jsonify({
            "prediction": label,
            "ham_probability": ham_probability,
            "spam_probability": spam_probability
        })

    except Exception as e:
        return jsonify({
            "error": str(e)
        }), 500


# ==========================================
# RUN APPLICATION
# ==========================================

if __name__ == "__main__":
    app.run(debug=True)
