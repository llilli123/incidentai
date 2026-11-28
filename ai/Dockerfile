FROM ollama/ollama:0.40.17
COPY Modelfile init-model.sh /opt/incidentai/
RUN chmod +x /opt/incidentai/init-model.sh
# Se conserva el entrypoint original de Ollama para el servidor.
# ai-init reutiliza la imagen y cambia el entrypoint.
