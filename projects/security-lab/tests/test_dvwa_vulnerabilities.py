"""Evidence checks for the DVWA write-ups.

Each test shows that the weakness exists at security level LOW and
is blocked or reduced at level IMPOSSIBLE. The results go into your write-ups.
Run only against your own local container.
"""
from conftest import set_security


def get(session, path, **params):
    return session.get(f"{session.base_url}{path}", params=params, timeout=10)


def test_sqli_low_returns_every_user(dvwa):
    set_security(dvwa, "low")
    normal = get(dvwa, "/vulnerabilities/sqli/", id="1", Submit="Submit")
    attack = get(dvwa, "/vulnerabilities/sqli/", id="1' OR '1'='1", Submit="Submit")
    # A normal request shows one user, the injected one shows all of them.
    assert attack.text.count("First name:") > normal.text.count("First name:")


def test_sqli_impossible_does_not_return_every_user(dvwa):
    set_security(dvwa, "impossible")
    attack = get(dvwa, "/vulnerabilities/sqli/", id="1' OR '1'='1", Submit="Submit")
    assert attack.text.count("First name:") <= 1


def test_reflected_xss_low_reflects_script_tag(dvwa):
    set_security(dvwa, "low")
    payload = "<script>alert(1)</script>"
    r = get(dvwa, "/vulnerabilities/xss_r/", name=payload)
    assert payload in r.text  # reflected back unescaped


def test_reflected_xss_impossible_escapes_script_tag(dvwa):
    set_security(dvwa, "impossible")
    payload = "<script>alert(1)</script>"
    r = get(dvwa, "/vulnerabilities/xss_r/", name=payload)
    assert payload not in r.text  # output is encoded


def test_command_injection_low_runs_second_command(dvwa):
    set_security(dvwa, "low")
    r = dvwa.post(
        f"{dvwa.base_url}/vulnerabilities/exec/",
        data={"ip": "127.0.0.1; echo INJECTED_MARKER", "Submit": "Submit"},
        timeout=10,
    )
    assert "INJECTED_MARKER" in r.text
