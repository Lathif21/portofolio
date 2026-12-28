"""Shared setup for the DVWA checks.

These checks only talk to a DVWA container on YOUR OWN machine.
The guard below refuses to run against anything else.
"""
import os
from urllib.parse import urlparse

import pytest
import requests
from bs4 import BeautifulSoup

BASE_URL = os.environ.get("DVWA_URL", "http://127.0.0.1:4280").rstrip("/")
USER = os.environ.get("DVWA_USER", "admin")
PASSWORD = os.environ.get("DVWA_PASSWORD", "password")  # DVWA default, published in its docs


def _token(html: str) -> str:
    field = BeautifulSoup(html, "html.parser").find("input", {"name": "user_token"})
    return field["value"] if field else ""


@pytest.fixture(scope="session")
def dvwa():
    host = urlparse(BASE_URL).hostname
    if host not in ("127.0.0.1", "localhost"):
        pytest.exit(f"Refusing to run: {host} is not localhost. Use only your own local DVWA.")

    s = requests.Session()
    try:
        page = s.get(f"{BASE_URL}/login.php", timeout=10)
    except requests.RequestException:
        pytest.skip("DVWA is not running. Start it with: docker compose up -d")

    s.post(
        f"{BASE_URL}/login.php",
        data={"username": USER, "password": PASSWORD, "Login": "Login", "user_token": _token(page.text)},
        timeout=10,
    )
    # DVWA keeps the difficulty in a cookie. "low" is the intentionally weak level.
    set_security(s, "low")
    check = s.get(f"{BASE_URL}/index.php", timeout=10)
    if "Logout" not in check.text:
        pytest.skip("Could not log in. Open /setup.php once, click 'Create / Reset Database', then retry.")
    s.base_url = BASE_URL
    return s


def set_security(session, level: str):
    # DVWA sets its own "security" cookie at login. Without the same domain and path, requests
    # would keep both cookies and send both, and DVWA would stay at its default level.
    session.cookies.set("security", level, domain=urlparse(BASE_URL).hostname, path="/")
