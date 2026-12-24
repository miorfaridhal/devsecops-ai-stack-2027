# DEMO BUG: floating tag, runs as root, no health check
FROM python:latest

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY app.py .

EXPOSE 8080
CMD ["python", "app.py"]
