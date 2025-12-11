FROM python:3.11-slim

WORKDIR /app

COPY cart-service/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY cart-service /app

EXPOSE 8013

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8013"]

