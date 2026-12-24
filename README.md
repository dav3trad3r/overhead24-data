# overhead24 data

Free data from [overhead24.com](https://overhead24.com), added to every day.

## Military satellite passes over every country, by month

[`overpasses/`](overpasses) has one spreadsheet (CSV) for each month: how many times each country's
military satellites passed over every country and territory, and how many different satellites they
were. Counting began on 20 October 2026. The current month's file grows each day.

| Column | What it is |
|---|---|
| `month` | The month (UTC) |
| `days` | Days counted. Less than the whole month in October 2026 and in the current month |
| `country`, `countryName` | The country passed over (ISO 3166 two-letter code) |
| `owner`, `ownerName` | Whose satellites |
| `passes` | Times they passed over |
| `satellites` | Different satellites that did |
| `minutes` | Total time overhead |

What the figures can and can't tell:

- A pass counts when the point on the ground directly beneath the satellite crosses the country, sea
  excluded. A satellite can often see or listen from outside the border, so these are not all the
  times it could observe the country.
- They are worked out from published orbits, not observed. Satellites whose orbits the US does not
  publish are missing.
- Military means the satellites that Jonathan McDowell's GCAT catalogue classes as military and
  CelesTrak lists as working. Geostationary satellites, which stay around one spot, are
  [listed separately](https://overhead24.com/geostationary).
- A country's own satellites are counted over it too.

For other dates, or by satellite, mission or day, use the
[page or the free API](https://overhead24.com/overpasses).

## Daily Bitcoin stamps

Each day overhead24 makes one fingerprint of everything it recorded that day and timestamps it in
Bitcoin with [OpenTimestamps](https://opentimestamps.org). [`stamps/`](stamps) keeps a copy of both
files for every day, so checking a record doesn't depend on overhead24.com being up or honest:

- `2026-12-22.json` is the day's manifest: the fingerprint, the number of records and the
  fingerprint of the day before's manifest.
- `2026-12-22.json.ots` is its Bitcoin timestamp.

To check a day, with the OpenTimestamps client:

```
ots verify stamps/2026-12-22.json.ots
```

To check one event or daily brief, follow the Proof link beside it on overhead24.com, or read
[how to do it yourself](https://overhead24.com/stamps#check-one-record). A stamp proves what was
recorded and when, not that it was right.

The daily update never changes a manifest that is already here: it stops with an error instead.

## Using the data

[CC BY 4.0](LICENSE): free to use, including commercially, with credit. For example:

> overhead24, "Military satellite passes over every country, by month".
> https://github.com/dav3trad3r/overhead24-data

Worked out from orbits published by [Space-Track.org](https://www.space-track.org) (USSPACECOM), which
are not included here. Military class and owner from
[GCAT](https://planet4589.org/space/gcat/) by Jonathan McDowell (CC BY 4.0). Borders from
[Natural Earth](https://www.naturalearthdata.com).

Something looks wrong? [Open an issue](../../issues).
