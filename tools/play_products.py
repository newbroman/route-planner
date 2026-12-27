"""Create the supporter products in store/products.json on Google Play and make them active.

Used by .github/workflows/products.yml (Actions > Supporter products > Run workflow). Without --apply it only reads
Play and prints the prices each product would get. A product Play already has is never changed, only reported.
Prices for other countries are Play's own conversion of the UK price, with tax added; the UK price is set exactly.

Reads the service-account key from PLAY_KEY. Usage: play_products.py <package> <products.json> [--apply]
"""
import json, os, sys
from decimal import Decimal, ROUND_HALF_UP
from google.oauth2 import service_account
from google.auth.transport.requests import AuthorizedSession

pkg, path = sys.argv[1:3]
apply = "--apply" in sys.argv
OPTION = "buy"
UK_VAT = Decimal("1.20")

creds = service_account.Credentials.from_service_account_info(
    json.loads(os.environ["PLAY_KEY"]), scopes=["https://www.googleapis.com/auth/androidpublisher"])
s = AuthorizedSession(creds)
base = f"https://androidpublisher.googleapis.com/androidpublisher/v3/applications/{pkg}"


def summary(line):
    print(line)
    with open(os.environ.get("GITHUB_STEP_SUMMARY", os.devnull), "a") as f:
        f.write(line + "\n\n")


def ok(r, what):
    if r.status_code >= 300:
        print(f"::error::{what}: Play answered {r.status_code}: {r.text[:800]}")
        sys.exit(1)
    return r.json()


def money(amount, currency):
    units = int(amount)
    return {"currencyCode": currency, "units": str(units), "nanos": int((amount - units) * 10**9)}


def show(m):
    return f"{int(m.get('units', 0)) + m.get('nanos', 0) / 10**9:.2f} {m['currencyCode']}"


def describe(p):
    out = []
    for o in p.get("purchaseOptions", []):
        regions = o.get("regionalPricingAndAvailabilityConfigs", [])
        some = [f"{r['regionCode']} {show(r['price'])}" for r in regions
                if r["regionCode"] in ("GB", "DE", "PL", "NO", "US") and "price" in r]
        out.append(f"{o['purchaseOptionId']} {o.get('state', 'not sent yet')}, {len(regions)} countries: {', '.join(some)}")
    return "; ".join(out)


for item in json.load(open(path, encoding="utf-8")):
    pid, gbp = item["id"], Decimal(item["gbp"])
    r = s.get(f"{base}/oneTimeProducts/{pid}")
    if r.status_code == 200:
        summary(f"{pid}: already on Play, left as it is. {describe(r.json())}")
        continue
    if r.status_code != 404:
        ok(r, f"{pid}: reading")
    net = (gbp / UK_VAT).quantize(Decimal("0.01"), ROUND_HALF_UP)
    conv = ok(s.post(f"{base}/pricing:convertRegionPrices", json={"price": money(net, "GBP")}), f"{pid}: prices")
    prices = {c: v["price"] for c, v in conv["convertedRegionPrices"].items()}
    prices["GB"] = money(gbp, "GBP")
    other = conv["convertedOtherRegionsPrice"]
    product = {
        "packageName": pkg, "productId": pid,
        "listings": [{"languageCode": "en-US", "title": item["name"], "description": item["description"]}],
        "purchaseOptions": [{
            "purchaseOptionId": OPTION,
            "buyOption": {"legacyCompatible": True},
            "regionalPricingAndAvailabilityConfigs": [
                {"regionCode": c, "price": p, "availability": "AVAILABLE"} for c, p in sorted(prices.items())],
            "newRegionsConfig": {"usdPrice": other["usdPrice"], "eurPrice": other["eurPrice"], "availability": "AVAILABLE"},
        }],
    }
    if not apply:
        summary(f"{pid} ({item['name']}): would create. {describe(product)}")
        continue
    ok(s.patch(f"{base}/onetimeproducts/{pid}", json=product, params={
        "allowMissing": "true", "updateMask": "listings,purchaseOptions",
        "regionsVersion.version": conv["regionVersion"]["version"]}), f"{pid}: creating")
    ok(s.post(f"{base}/oneTimeProducts/{pid}/purchaseOptions:batchUpdateStates", json={"requests": [
        {"activatePurchaseOptionRequest": {"packageName": pkg, "productId": pid, "purchaseOptionId": OPTION}}]}),
       f"{pid}: activating")
    summary(f"{pid} ({item['name']}): created. {describe(ok(s.get(f'{base}/oneTimeProducts/{pid}'), pid))}")
