"""Minimal synthetic ERP and Gemini double for CORE 15.3. No real AI or payments."""
import hashlib
import hmac
import json
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

ERP_KEY = os.environ["API_KEY"]
GEMINI_KEY = os.environ["GEMINI_SIM_CLAVE"]
MODEL = "gemini-lab"
PROVIDERS = {
    "P-101": {"codigo": "P-101", "nombre": "Ferreteria Andes", "estado": "vigente"},
    "P-102": {"codigo": "P-102", "nombre": "Transportes del Sur", "estado": "vigente"},
    "P-103": {"codigo": "P-103", "nombre": "Insumos Norte", "estado": "suspendido"},
}

def vector(text, dim):
    out, i = [], 0
    while len(out) < dim:
        i += 1
        digest = hashlib.sha256(text.encode("utf-8") + str(i).encode()).digest()
        for j in range(0, len(digest), 2):
            out.append(round((int.from_bytes(digest[j:j+2], "big") / 65535.0) * 2 - 1, 6))
    return out[:dim]

class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        # Do not log URLs, headers or request content.
        return

    def send(self, code, obj, stream=False):
        data = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        if stream:
            data = b"data: " + data + b"\n\n"
        self.send_response(code)
        self.send_header("Content-Type", "text/event-stream" if stream else "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def authorized(self, candidate, expected):
        if candidate and hmac.compare_digest(candidate, expected):
            return True
        self.send(403, {"error": "Acceso no autorizado"})
        return False

    def gemini_authorized(self):
        return self.authorized(self.headers.get("x-goog-api-key") or parse_qs(urlparse(self.path).query).get("key", [""])[0], GEMINI_KEY)

    def body(self):
        size = int(self.headers.get("Content-Length", "0"))
        if not 0 < size <= 262144:
            raise ValueError("Invalid body length")
        return json.loads(self.rfile.read(size))

    def do_GET(self):
        path = urlparse(self.path).path.rstrip("/")
        if path == "/salud":
            return self.send(200, {"estado": "ok"})
        if path == "/gemini-sim/v1beta/models":
            if self.gemini_authorized():
                return self.send(200, {"models": [{"name": "models/" + MODEL, "supportedGenerationMethods": ["generateContent"]}]})
            return
        if path.startswith("/api/v1/proveedores/"):
            if not self.authorized(self.headers.get("X-API-Key"), ERP_KEY):
                return
            provider = PROVIDERS.get(path.rsplit("/", 1)[-1])
            return self.send(200, provider) if provider else self.send(404, {"error": "Proveedor no encontrado"})
        self.send(404, {"error": "Ruta no existe"})

    def do_POST(self):
        path = urlparse(self.path).path
        if not path.startswith("/gemini-sim/v1beta/models/"):
            return self.send(404, {"error": "Ruta no existe"})
        if not self.gemini_authorized():
            return
        try:
            body = self.body()
            if path.endswith(":embedContent"):
                text = " ".join(p.get("text", "") for p in body.get("content", {}).get("parts", [])).strip()
                dim = int(body.get("outputDimensionality", 3072))
                if not text or not 1 <= dim <= 3072:
                    raise ValueError("Invalid embedding request")
                return self.send(200, {"embedding": {"values": vector(text, dim)}, "usageMetadata": {"promptTokenCount": len(text.split())}})
            if path.endswith(":generateContent") or path.endswith(":streamGenerateContent"):
                parts = [p for c in body.get("contents", []) for p in c.get("parts", [])]
                text = " ".join(p.get("text", "") for p in parts).strip()
                function_result = next((p["functionResponse"] for p in parts if "functionResponse" in p), None)
                tools = [d for t in body.get("tools", []) for d in (t.get("functionDeclarations") or t.get("function_declarations") or [])]
                if function_result is not None:
                    part = {"text": "SIMULACION del laboratorio: herramienta de lectura ejecutada; " + json.dumps(function_result.get("response"), ensure_ascii=False)[:160]}
                elif any(t.get("name") == "consultar_estado_aprobacion" for t in tools):
                    part = {"functionCall": {"name": "consultar_estado_aprobacion", "args": {}}}
                else:
                    part = {"text": "SIMULACION del laboratorio; no es una decision de Gemini."}
                result = {"candidates": [{"content": {"role": "model", "parts": [part]}, "finishReason": "STOP", "index": 0}], "usageMetadata": {"promptTokenCount": len(text.split()), "candidatesTokenCount": len(part.get("text", "").split()), "totalTokenCount": len(text.split()) + len(part.get("text", "").split())}, "modelVersion": MODEL}
                return self.send(200, result, stream=path.endswith(":streamGenerateContent"))
            return self.send(404, {"error": "Ruta no existe"})
        except (ValueError, TypeError, AttributeError, KeyError):
            self.send(400, {"error": "Solicitud invalida"})

if __name__ == "__main__":
    ThreadingHTTPServer(("0.0.0.0", 8080), Handler).serve_forever()
