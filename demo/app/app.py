"""Order lookup service: a tiny demo app for the DevSecOps pipelines in this repo.

DELIBERATELY INSECURE. This version is only for the "demo: introduce vulnerabilities" pull
request, which is never merged. Each "DEMO BUG" comment marks a mistake a check should catch.
"""

import os
import sqlite3
import subprocess

import yaml
from flask import Flask, jsonify, request

app = Flask(__name__)
DB_PATH = os.environ.get("DB_PATH", "/data/shop.db")


def db():
    return sqlite3.connect(DB_PATH)


@app.get("/healthz")
def healthz():
    return {"status": "ok"}


@app.get("/orders")
def orders():
    customer = request.args.get("customer", "")
    with db() as conn:
        # DEMO BUG: user input pasted into SQL (SQL injection)
        rows = conn.execute(
            f"SELECT id, status FROM orders WHERE customer = '{customer}'"
        ).fetchall()
    return jsonify([{"id": r[0], "status": r[1]} for r in rows])


@app.get("/invoice")
def invoice():
    order_id = request.args.get("id", "")
    # DEMO BUG: user input in a shell command (command injection)
    return subprocess.check_output(f"/app/make-invoice.sh {order_id}", shell=True)


@app.post("/import")
def import_orders():
    # DEMO BUG: unsafe YAML loader can run code from the request body
    data = yaml.load(request.data, Loader=yaml.Loader)
    return jsonify({"imported": len(data)})


if __name__ == "__main__":
    # DEMO BUG: debugger on and listening on every interface (remote code execution)
    app.run(host="0.0.0.0", port=8080, debug=True)
