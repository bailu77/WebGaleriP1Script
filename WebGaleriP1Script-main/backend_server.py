import os
import io
import json
import time
import requests
import torch
import torch.nn as nn
from torchvision import transforms, models
from PIL import Image
from flask import Flask, request, jsonify, Response
from flask_cors import CORS
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

MODEL_PATH = "model_cnn_galeri.pth"
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
PINATA_JWT = os.getenv("PINATA_JWT", "").strip()

device = torch.device("cpu")
checkpoint = torch.load(MODEL_PATH, map_location=device, weights_only=False)
CLASS_NAMES = checkpoint.get("class_names", ["Foto", "Ilustrasi", "Poster"])

cnn_model = models.mobilenet_v2(weights=None)
in_features = cnn_model.classifier[1].in_features
cnn_model.classifier[1] = nn.Linear(in_features, len(CLASS_NAMES))
cnn_model.load_state_dict(checkpoint["model_state_dict"])
cnn_model.eval()

preprocess = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

def predict_image_category(pil_img):
    t0 = time.time()
    tensor = preprocess(pil_img).unsqueeze(0).to(device)
    with torch.no_grad():
        outputs = cnn_model(tensor)
        probs = torch.softmax(outputs, dim=1)[0]
        conf, idx = torch.max(probs, 0)
    elapsed_ms = round((time.time() - t0) * 1000, 2)

    prob_dict = {CLASS_NAMES[i]: round(float(probs[i].item()) * 100, 2) for i in range(len(CLASS_NAMES))}
    return CLASS_NAMES[idx.item()], round(float(conf.item()) * 100, 2), prob_dict, elapsed_ms

def generate_llm_description(title, category, confidence, creator_notes=""):
    prompt = (
        f"Kamu adalah kurator galeri karya multimedia kampus. Buatkan draf deskripsi katalog singkat "
        f"(2 sampai 3 kalimat bahasa Indonesia yang baku dan informatif) untuk karya berikut:\n"
        f"- Judul Karya: {title or 'Tanpa Judul'}\n"
        f"- Kategori Hasil Klasifikasi AI: {category} (tingkat keyakinan {confidence}%)\n"
        f"- Catatan Pembuat: {creator_notes or 'Tidak ada catatan tambahan'}\n"
        f"Langsung tulis paragraf deskripsinya tanpa kalimat pembuka."
    )

    if GEMINI_API_KEY and not GEMINI_API_KEY.startswith("isi_"):
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={GEMINI_API_KEY}"
        payload = {"contents": [{"parts": [{"text": prompt}]}]}
        try:
            resp = requests.post(url, json=payload, timeout=15)
            if resp.status_code == 200:
                data = resp.json()
                text = data["candidates"][0]["content"]["parts"][0]["text"].strip()
                return text, "gemini-2.5-flash"
        except Exception as e:
            print(f"[Peringatan LLM] Gagal memanggil API Gemini: {e}")

    fallback_text = (
        f"Karya berjudul '{title or 'Karya Multimedia'}' diklasifikasikan ke dalam kategori {category} "
        f"dengan tingkat keyakinan model sebesar {confidence}%. "
        f"{'Catatan pembuat: ' + creator_notes + '. ' if creator_notes else ''}"
        f"Aset visual ini telah melalui tahap prakurasi otomatis sebelum pencatatan metadata token di galeri."
    )
    return fallback_text, "template-fallback"

@app.route("/health", methods=["GET"])
def health_check():
    return jsonify({
        "status": "ok",
        "model_loaded": MODEL_PATH,
        "classes": CLASS_NAMES,
        "experiment": checkpoint.get("selected_experiment", "MobileNetV2"),
        "llm_configured": bool(GEMINI_API_KEY and not GEMINI_API_KEY.startswith("isi_")),
        "pinata_configured": bool(PINATA_JWT and not PINATA_JWT.startswith("isi_"))
    })

@app.route("/analyze-asset", methods=["POST"])
def analyze_asset():
    if "file" not in request.files:
        return jsonify({"error": "File gambar wajib diunggah pada field 'file'"}), 400

    file = request.files["file"]
    title = request.form.get("title", "").strip()
    creator_notes = request.form.get("notes", "").strip()

    try:
        img_bytes = file.read()
        pil_img = Image.open(io.BytesIO(img_bytes)).convert("RGB")
    except Exception:
        return jsonify({"error": "Format gambar tidak valid atau rusak"}), 400

    category, confidence, probabilities, inf_ms = predict_image_category(pil_img)
    draft_desc, llm_source = generate_llm_description(title, category, confidence, creator_notes)

    return jsonify({
        "predicted_class": category,
        "category": category,
        "confidence": confidence,
        "probabilities": probabilities,
        "inference_ms": inf_ms,
        "draft_description": draft_desc,
        "llm_source": llm_source,
        "ai_assisted": True
    })

@app.route("/upload-ipfs", methods=["POST"])
def upload_ipfs():
    if not PINATA_JWT or PINATA_JWT.startswith("isi_"):
        return jsonify({"error": "PINATA_JWT belum dikonfigurasi di file .env server backend"}), 500

    if "file" not in request.files:
        return jsonify({"error": "File gambar tidak ditemukan"}), 400

    file = request.files["file"]
    raw_metadata = request.form.get("metadata", "{}")
    try:
        metadata_obj = json.loads(raw_metadata)
    except json.JSONDecodeError:
        return jsonify({"error": "Format JSON metadata tidak valid"}), 400

    headers = {"Authorization": f"Bearer {PINATA_JWT}"}

    files_payload = {"file": (file.filename, file.read(), file.content_type or "image/jpeg")}
    file_resp = requests.post("https://api.pinata.cloud/pinning/pinFileToIPFS", files=files_payload, headers=headers, timeout=30)
    if file_resp.status_code != 200:
        return jsonify({"error": f"Gagal upload gambar ke Pinata: {file_resp.text}"}), 502

    image_cid = file_resp.json()["IpfsHash"]
    metadata_obj["image"] = f"ipfs://{image_cid}"

    json_payload = {
        "pinataMetadata": {"name": f"Metadata_{metadata_obj.get('name', 'GaleriNFT')}"},
        "pinataContent": metadata_obj
    }
    json_resp = requests.post("https://api.pinata.cloud/pinning/pinJSONToIPFS", json=json_payload, headers=headers, timeout=30)
    if json_resp.status_code != 200:
        return jsonify({"error": f"Gagal upload metadata JSON ke Pinata: {json_resp.text}"}), 502

    metadata_cid = json_resp.json()["IpfsHash"]

    return jsonify({
        "image_cid": image_cid,
        "metadata_cid": metadata_cid,
        "token_uri": f"ipfs://{metadata_cid}",
        "gateway_url": f"https://gateway.pinata.cloud/ipfs/{metadata_cid}"
    })

@app.route("/ipfs-image/<cid>", methods=["GET"])
def proxy_ipfs_image(cid):
    clean_cid = "".join(ch for ch in cid if ch.isalnum())
    if not clean_cid:
        return jsonify({"error": "CID tidak valid"}), 400

    gateways = [
        f"https://gateway.pinata.cloud/ipfs/{clean_cid}",
        f"https://ipfs.io/ipfs/{clean_cid}",
        f"https://dweb.link/ipfs/{clean_cid}",
    ]
    for url in gateways:
        try:
            resp = requests.get(url, timeout=10)
            if resp.status_code == 200 and resp.content:
                content_type = resp.headers.get("Content-Type", "image/jpeg")
                return Response(resp.content, status=200, content_type=content_type)
        except Exception:
            continue

    return jsonify({"error": "Gambar tidak dapat dimuat dari gateway IPFS"}), 502

if __name__ == "__main__":
    print("Server Backend AI & IPFS berjalan di http://127.0.0.1:5000")
    app.run(host="127.0.0.1", port=5000, debug=False)