"""Simulador exclusivo de CI: no ejecuta ni evalúa modelos reales."""
import json
from http.server import BaseHTTPRequestHandler, HTTPServer


class Handler(BaseHTTPRequestHandler):
    def respond(self, value):
        data = json.dumps(value).encode('utf-8')
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.path != '/api/tags':
            self.send_error(404)
            return
        self.respond({'models': [
            {'name': 'incidentai-qwen:local', 'digest': 'ci-simulado'},
            {'name': 'incidentai-qwen:latest', 'digest': 'ci-simulado'},
        ]})

    def do_POST(self):
        if self.path != '/api/chat':
            self.send_error(404)
            return
        self.rfile.read(int(self.headers.get('Content-Length', 0)))
        result = {'categoria': 'red', 'prioridad': 'media',
                  'resumen': 'Respuesta simulada de CI',
                  'posible_causa': 'Causa simulada',
                  'solucion_sugerida': 'Revisar conexión de prueba'}
        self.respond({'message': {'content': json.dumps(result)}})


HTTPServer(('0.0.0.0', 11434), Handler).serve_forever()
