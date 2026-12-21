"""Order lookup service: a tiny demo app for the DevSecOps pipelines in this repo.

This is the safe version. The open "demo: introduce vulnerabilities" pull request changes it
on purpose so you can watch each check catch a different problem. Never deploy the PR version.
"""

import os
import sqlite3

from flask import Flask, abort, jsonify, request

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
    if not customer.isalnum():
        abort(400, "customer must be letters and digits")
    with db() as conn:
        rows = conn.execute(
            "SELECT id, status FROM orders WHERE customer = ?", (customer,)
        ).fetchall()
    return jsonify([{"id": r[0], "status": r[1]} for r in rows])


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=8080)
