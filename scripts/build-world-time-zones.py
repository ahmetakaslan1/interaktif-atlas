"""Build Atlas clock locations from IANA zone.tab and the country source file."""

import argparse
import json
import re
from pathlib import Path


def coordinate(value, degree_digits):
    digits = value[1:]
    sign = -1 if value.startswith("-") else 1
    degrees = int(digits[:degree_digits])
    minutes = int(digits[degree_digits:degree_digits + 2])
    seconds = int(digits[degree_digits + 2:] or "0")
    return round(sign * (degrees + minutes / 60 + seconds / 3600), 4)


def lon_distance(a, b):
    return abs((a - b + 180) % 360 - 180)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("zone_tab", type=Path)
    parser.add_argument("country_source", type=Path)
    args = parser.parse_args()
    raw = json.loads(args.country_source.read_text(encoding="utf-8-sig"))
    iso_codes = {c.get("ccn3"): c["cca2"] for c in raw}
    zones_by_iso = {}
    for line in args.zone_tab.read_text(encoding="utf-8").splitlines():
        if not line or line.startswith("#"):
            continue
        iso, coords, zone, *_ = line.split("\t")
        lat, lon = re.findall(r"[+-][0-9]+", coords)
        zones_by_iso.setdefault(iso, []).append(
            {"zone": zone, "lat": coordinate(lat, 2), "lon": coordinate(lon, 3)}
        )

    atlas = Path(__file__).resolve().parent.parent / "src" / "data"
    cards = json.loads((atlas / "countries.json").read_text(encoding="utf-8-sig"))
    output = {}
    for card in cards:
        options = zones_by_iso.get(iso_codes.get(card["id"]))
        if not options:
            continue
        lat, lon = card["center"]
        nearest = min(
            options,
            key=lambda location: (
                location["zone"] != card["zone"],
                (lat - location["lat"]) ** 2 + lon_distance(lon, location["lon"]) ** 2,
            ),
        )
        output[card["id"]] = {
            **nearest,
            "zone": card["zone"] or nearest["zone"],
        }
    (atlas / "worldTimeZones.json").write_text(
        json.dumps(output, separators=(",", ":")) + "\n", encoding="utf-8"
    )


if __name__ == "__main__":
    main()

