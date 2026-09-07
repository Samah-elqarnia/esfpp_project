from fastapi import FastAPI
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer
from huggingface_hub import snapshot_download

app = FastAPI(title="ESFPP Embeddings API")

print("Téléchargement du modèle (fichiers essentiels uniquement)...")

# 1. On télécharge le modèle en ignorant tous les gros fichiers inutiles (.onnx)
model_path = snapshot_download(
    repo_id="sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2",
    ignore_patterns=["*.onnx", "*.ot", "*.msgpack", "*.h5"]
)

# 2. On charge le modèle depuis les fichiers locaux allégés
model = SentenceTransformer(model_path)

class TextRequest(BaseModel):
    text: str

@app.post("/embed")
def embed_text(request: TextRequest):
    # Encodage du texte et conversion en liste native Python
    vector = model.encode(request.text).tolist()
    return {"vector": vector}

# Lancement : uvicorn main:app --host 0.0.0.0 --port 8001