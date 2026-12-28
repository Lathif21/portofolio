"""Evidence checks for the DVWA write-ups.

Each test shows that the weakness exists at security level LOW and
is blocked or reduced at level IMPOSSIBLE. The results go into your write-ups.
Run only against your own local container.

Why the IMPOSSIBLE tests send a token and a control request:
At IMPOSSIBLE level DVWA rejects any request without a valid anti-CSRF token by
redirecting away. A test that just checks "the payload is not in the page" would then
pass for the wrong reason. So these tests (1) fetch a real token and (2) first prove
that a normal request works, and only then check that the attack is blocked.
"""
import pytest
from bs4 import BeautifulSoup

from conftest import PASSWORD, set_security


def get(session, path, **params):
    return session.get(f"{session.base_url}{path}", params=params, timeout=10)


def fresh_token(session, path):
    """Open the page and read the hidden anti-CSRF field DVWA puts in its form."""
    page = session.get(f"{session.base_url}{path}", timeout=10)
    field = BeautifulSoup(page.text, "html.parser").find("input", {"name": "user_token"})
    if not field:
        pytest.fail(f"No user_token found on {path}. Is DVWA logged in and set up?")
    return field["value"]


# ---------- SQL injection ----------

def test_sqli_low_returns_every_user(dvwa):
    set_security(dvwa, "low")
    normal = get(dvwa, "/vulnerabilities/sqli/", id="1", Submit="Submit")
    attack = get(dvwa, "/vulnerabilities/sqli/", id="1' OR '1'='1", Submit="Submit")
    # A normal request shows one user, the injected one shows all of them.
    assert normal.text.count("First name:") == 1
    assert attack.text.count("First name:") > 1


def test_sqli_impossible_blocks_injection(dvwa):
    set_security(dvwa, "impossible")
    path = "/vulnerabilities/sqli/"
    control = get(dvwa, path, id="1", Submit="Submit", user_token=fresh_token(dvwa, path))
    assert control.text.count("First name:") == 1, "control request must work, or this test proves nothing"

    attack = get(dvwa, path, id="1' OR '1'='1", Submit="Submit", user_token=fresh_token(dvwa, path))
    assert attack.text.count("First name:") == 0


# ---------- Reflected XSS ----------

def test_reflected_xss_low_reflects_script_tag(dvwa):
    set_security(dvwa, "low")
    payload = "<script>alert(1)</script>"
    r = get(dvwa, "/vulnerabilities/xss_r/", name=payload)
    assert payload in r.text  # reflected back unescaped


def test_reflected_xss_impossible_escapes_script_tag(dvwa):
    set_security(dvwa, "impossible")
    path = "/vulnerabilities/xss_r/"
    control = get(dvwa, path, name="Lathif", user_token=fresh_token(dvwa, path))
    assert "Hello Lathif" in control.text, "control request must work, or this test proves nothing"

    payload = "<script>alert(1)</script>"
    r = get(dvwa, path, name=payload, user_token=fresh_token(dvwa, path))
    assert payload not in r.text
    assert "&lt;script&gt;" in r.text  # shown as text, not executed


# ---------- Command injection ----------

def test_command_injection_low_runs_second_command(dvwa):
    set_security(dvwa, "low")
    r = dvwa.post(
        f"{dvwa.base_url}/vulnerabilities/exec/",
        data={"ip": "127.0.0.1; echo INJECTED_MARKER", "Submit": "Submit"},
        timeout=10,
    )
    assert "INJECTED_MARKER" in r.text


def test_command_injection_impossible_rejects_extra_command(dvwa):
    set_security(dvwa, "impossible")
    path = "/vulnerabilities/exec/"
    r = dvwa.post(
        f"{dvwa.base_url}{path}",
        data={"ip": "127.0.0.1; echo INJECTED_MARKER", "Submit": "Submit", "user_token": fresh_token(dvwa, path)},
        timeout=10,
    )
    assert r.status_code == 200
    assert "Ping a device" in r.text, "page must have loaded normally"
    assert "INJECTED_MARKER" not in r.text


# ---------- CSRF ----------
# These requests "change" the password to the one already in use, so the lab login keeps working.

CSRF_PATH = "/vulnerabilities/csrf/"
SAME_PASSWORD = {"password_new": PASSWORD, "password_conf": PASSWORD, "Change": "Change"}


def test_csrf_low_changes_password_without_token(dvwa):
    set_security(dvwa, "low")
    r = get(dvwa, CSRF_PATH, **SAME_PASSWORD)
    assert "Password Changed." in r.text


def test_csrf_impossible_needs_token_and_current_password(dvwa):
    set_security(dvwa, "impossible")
    control = get(dvwa, CSRF_PATH, password_current=PASSWORD, user_token=fresh_token(dvwa, CSRF_PATH), **SAME_PASSWORD)
    assert "Password Changed." in control.text, "control request must work, or this test proves nothing"

    no_token = get(dvwa, CSRF_PATH, password_current=PASSWORD, **SAME_PASSWORD)
    assert "Password Changed." not in no_token.text

    no_current_password = get(dvwa, CSRF_PATH, user_token=fresh_token(dvwa, CSRF_PATH), **SAME_PASSWORD)
    assert "current password incorrect" in no_current_password.text
