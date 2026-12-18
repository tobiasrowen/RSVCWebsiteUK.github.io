# National rankings CSV

Place the latest exported rankings file at `data/national-rankings.csv`. The
first row must contain the column names; the page uses those names and the
remaining rows to build the table, so the exporter's column format can be
decided later. Standard quoted CSV fields (including commas and line breaks)
are supported.

The page displays a download link when the file is available. Replace this
file with each new export to publish updated rankings.

## Uploading rankings to an API

The optional Python uploader at `scripts/upload_rankings.py` sends a JSON
document to a configurable HTTP API. The API URL can be set with `--url` or
`RANKINGS_API_URL`; the method defaults to `POST` and can be set with
`--method` or `RANKINGS_API_METHOD` (`POST`, `PUT`, or `PATCH`).

```sh
python3 scripts/upload_rankings.py rankings.json --url https://api.example.com/rankings
```

Custom headers can be provided as a JSON object with `--headers`, or through
`RANKINGS_API_HEADERS`. For example, use an environment variable for
credentials rather than putting secrets in shell history:

```sh
export RANKINGS_API_HEADERS='{"Authorization":"Bearer YOUR_TOKEN"}'
python3 scripts/upload_rankings.py rankings.json --url https://api.example.com/rankings
```

The [RSVCUK-ranking desktop application](https://github.com/tobiasrowen/RSVCUK-ranking)
exports a versioned JSON document containing the ranking period, events, and
crew results. The uploader sends that document unchanged; see the full schema
and API reference in [the uploader documentation](../scripts/README.md).

The website currently displays rankings from CSV and GitHub Pages cannot
receive HTTP uploads. Publishing the application's JSON export through an API
requires a separate server-side receiver.
