FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 CODINO_HOME=/state CODINO_MODE=production
WORKDIR /opt/codino/codino-ai
COPY codino-ai/requirements.txt codino-ai/tested-versions.txt ./
RUN pip install --no-cache-dir -r requirements.txt -c tested-versions.txt \
 && useradd --create-home --uid 10001 codino \
 && mkdir /state && touch /state/.volume && chown codino:codino /state && chmod 700 /state
COPY codino-ai/app ./app
COPY Codino /opt/codino/Codino
USER codino
EXPOSE 8000
HEALTHCHECK --interval=20s --timeout=5s --start-period=20s CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/health')"
CMD ["python","-m","uvicorn","app.main:app","--host","0.0.0.0","--port","8000","--proxy-headers","--forwarded-allow-ips=*"]
