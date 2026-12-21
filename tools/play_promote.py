"""Promote the release on one Play track to another, without uploading anything.

Used by .github/workflows/release.yml when "promote_from" is set. Play refuses a version code it already
has, so a build already on Internal testing reaches Production by being promoted, not uploaded again.

Reads the service-account key from PLAY_KEY. Usage: play_promote.py <package> <from-track> <to-track>
"""
import json, os, sys
from google.oauth2 import service_account
from google.auth.transport.requests import AuthorizedSession

pkg, src, dst = sys.argv[1:4]
creds = service_account.Credentials.from_service_account_info(
    json.loads(os.environ["PLAY_KEY"]), scopes=["https://www.googleapis.com/auth/androidpublisher"])
s = AuthorizedSession(creds)
base = f"https://androidpublisher.googleapis.com/androidpublisher/v3/applications/{pkg}/edits"

def ok(r):
    if r.status_code >= 300:
        print(f"::error::Play answered {r.status_code}: {r.text[:500]}")
        sys.exit(1)
    return r.json()

edit = ok(s.post(base, json={}))["id"]
rel = [r for r in ok(s.get(f"{base}/{edit}/tracks/{src}")).get("releases", []) if r.get("status") == "completed"]
if not rel:
    print(f"::error::no completed release on {src}")
    sys.exit(1)
r = max(rel, key=lambda r: max(int(c) for c in r["versionCodes"]))
new = {k: r[k] for k in ("name", "versionCodes", "releaseNotes") if k in r}
new["status"] = "completed"
ok(s.put(f"{base}/{edit}/tracks/{dst}", json={"track": dst, "releases": [new]}))
ok(s.post(f"{base}/{edit}:commit"))
msg = f"Promoted {r.get('name', '')} (codes {', '.join(r['versionCodes'])}) from {src} to {dst}"
print(msg)
with open(os.environ.get("GITHUB_STEP_SUMMARY", os.devnull), "a") as f:
    f.write(msg + "\n")
