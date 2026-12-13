"""CYRO - Intelligent Cybersecurity Platform (entry point)."""
import gzip
import io
import os
import secrets
import socket
import time
from datetime import timedelta

from werkzeug.middleware.proxy_fix import ProxyFix
from flask import Flask, abort, g, jsonify, render_template, request, session as browser_session

import config
from backend import db, security
from backend.api import bp as api_bp

# slug -> (template, title i18n key, icon)
PAGES = {
    "url-scanner": ("url.html", "nav_url", "link"),
    "phishing": ("phishing.html", "nav_phish", "mail"),
    "password": ("password.html", "nav_pass", "key"),
    "file-checker": ("file.html", "nav_file", "file"),
    "quiz": ("quiz.html", "nav_quiz", "quiz"),
    "soc": ("soc.html", "nav_soc", "soc"),
    "comm": ("comm.html", "nav_comm", "comm"),
    "lab": ("lab.html", "nav_lab", "lab"),
    "reports": ("reports.html", "nav_reports", "report"),
}


_lan_cache = {"t": 0.0, "ip": ""}


def _lan_ip():
    """Local network address, looked up at most once a minute (it used to run on every page view)."""
    now = time.time()
    if now - _lan_cache["t"] > 60:
        try:
            with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
                s.settimeout(0.2)
                s.connect(("10.255.255.255", 1))       # no packet is sent; it only selects the local interface
                _lan_cache["ip"] = s.getsockname()[0]
        except OSError:
            _lan_cache["ip"] = ""
        _lan_cache["t"] = now
    return _lan_cache["ip"]


def lan_url(host_url=""):
    """Address visitors on the same Wi-Fi can open (used for the booth QR code)."""
    forced = os.environ.get("CYRO_PUBLIC_URL")
    if forced:
        return forced.rstrip("/") + "/"
    port = os.environ.get("PORT", "5000")
    ip = _lan_ip()
    if ip and not ip.startswith("127."):
        return f"http://{ip}:{port}/"
    return host_url or f"http://127.0.0.1:{port}/"


def create_app():
    app = Flask(__name__, template_folder="frontend/templates",
                static_folder="frontend/static")
    app.config["MAX_CONTENT_LENGTH"] = config.MAX_CONTENT_LENGTH
    # Cache versionless static assets briefly; browser revalidates after deploys.
    app.config["SEND_FILE_MAX_AGE_DEFAULT"] = timedelta(hours=1)
    app.secret_key = os.environ.get("CYRO_SECRET_KEY") or secrets.token_hex(32)
    if os.environ.get("RENDER") and not os.environ.get("CYRO_SECRET_KEY"):
        raise RuntimeError("CYRO_SECRET_KEY must be configured in production")
    app.config.update(
        SESSION_COOKIE_NAME="cyro_visitor",
        SESSION_COOKIE_HTTPONLY=True,
        SESSION_COOKIE_SAMESITE="Lax",
        SESSION_COOKIE_SECURE=os.environ.get("SESSION_COOKIE_SECURE", "true" if os.environ.get("RENDER") else "false").lower() == "true",
        PERMANENT_SESSION_LIFETIME=timedelta(days=30),
    )
    # Behind Render's proxy: use the real client IP (rate limiting) and HTTPS scheme.
    app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1)
    db.init_db()
    app.register_blueprint(api_bp)

    @app.before_request
    def establish_anonymous_visitor():
        visitor_id = browser_session.get("visitor_id")
        if not visitor_id:
            visitor_id = secrets.token_urlsafe(32)
            browser_session["visitor_id"] = visitor_id
        if not browser_session.get("csrf_token"):
            browser_session["csrf_token"] = secrets.token_urlsafe(32)
        browser_session.permanent = True
        g.cyro_owner_token = db.set_owner(visitor_id)
        db.init_db()
        db.cleanup_visitors()

    @app.teardown_request
    def release_anonymous_visitor(_error=None):
        token = getattr(g, "cyro_owner_token", None)
        if token is not None:
            db.reset_owner(token)

    @app.context_processor
    def inject():
        return {"csrf_token": browser_session.get("csrf_token", ""), "max_file_mb": config.MAX_FILE_MB, "lab_geo": config.LAB_SERVER_GEO,
                "booth_url": lan_url(request.host_url)}

    @app.after_request
    def security_headers(resp):
        resp.headers["Content-Security-Policy"] = (
            "default-src 'self'; img-src 'self' data:; "
            "style-src 'self'; script-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
        resp.headers["X-Content-Type-Options"] = "nosniff"
        resp.headers["Referrer-Policy"] = "no-referrer"
        resp.headers["X-Frame-Options"] = "DENY"
        if request.path.startswith("/api/"):
            resp.headers["Cache-Control"] = "no-store"
        elif request.path.startswith("/static/"):
            # urls with ?v=... are versioned by the templates, so they can be cached for a year
            if "v" in request.args:
                resp.headers["Cache-Control"] = "public, max-age=31536000, immutable"
            elif "/fonts/" in request.path or "/data/" in request.path:
                resp.headers["Cache-Control"] = "public, max-age=86400"
            else:
                resp.headers["Cache-Control"] = "public, max-age=3600"
        return resp

    @app.errorhandler(413)
    def too_big(_):
        return security.api_error("file_too_large", 413)

    @app.errorhandler(404)
    def not_found(_):
        if request.path.startswith("/api/"):
            return security.api_error("not_found", 404)
        return render_template("tool_stub.html", active="", key="err_404", icon="shield"), 404

    @app.errorhandler(500)
    def server_error(_):
        if request.path.startswith("/api/"):
            return security.api_error("server", 500)
        return render_template("tool_stub.html", active="", key="err_500", icon="shield"), 500

    @app.route("/")
    def home():
        return render_template("home.html", active="home")

    @app.route("/dashboard")
    def dashboard():
        return render_template("dashboard.html", active="dashboard")

    _gz_cache = {}
    _TEXT = ("text/html", "text/css", "text/javascript", "application/javascript", "application/json", "image/svg+xml", "text/plain")

    @app.after_request
    def speed(resp):
        """Compress text responses and let browsers keep versioned static files (booth Wi-Fi is often slow)."""
        path = request.path
        if (resp.status_code != 200 or "gzip" not in request.headers.get("Accept-Encoding", "")
                or resp.headers.get("Content-Encoding") or resp.mimetype not in _TEXT):
            return resp
        resp.direct_passthrough = False
        data = resp.get_data()
        if len(data) < 600:
            return resp
        key = (request.full_path, resp.headers.get("ETag")) if path.startswith("/static/") and resp.headers.get("ETag") else None
        packed = _gz_cache.get(key) if key else None
        if packed is None:
            packed = gzip.compress(data, compresslevel=6, mtime=0)
            if key and len(_gz_cache) < 200:
                _gz_cache[key] = packed
        resp.set_data(packed)
        resp.headers["Content-Encoding"] = "gzip"
        resp.headers["Vary"] = "Accept-Encoding"
        return resp

    @app.route("/qr.svg")
    def qr_svg():
        """QR code of the booth address (never of user-supplied text)."""
        try:
            import segno
        except ImportError:
            abort(404)
        buf = io.BytesIO()
        segno.make(lan_url(request.host_url), error="m").save(buf, kind="svg", scale=8, border=2, dark="#000521", light="#FFFFFF")
        return app.response_class(buf.getvalue(), mimetype="image/svg+xml", headers={"Cache-Control": "no-store"})

    @app.route("/<slug>")
    def page(slug):
        if slug not in PAGES:
            abort(404)
        tpl, key, icon = PAGES[slug]
        return render_template(tpl, active=slug, key=key, icon=icon)

    return app


app = create_app()

if __name__ == "__main__":
    print("\n  CYRO is running.\n  This laptop : http://127.0.0.1:5000\n  Visitors    : " + lan_url() + "   (same Wi-Fi)\n")
    app.run(host="0.0.0.0", port=5000, debug=False)
