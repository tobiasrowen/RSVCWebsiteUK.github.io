# National rankings CSV

Place the latest exported rankings file at `data/national-rankings.csv`. The
first row must contain the column names; the page uses those names and the
remaining rows to build the table, so the exporter's column format can be
decided later. Standard quoted CSV fields (including commas and line breaks)
are supported.

The page displays a download link when the file is available. Replace this
file with each new export to publish updated CSV rankings.

## Uploading rankings to an API

The optional Python uploader at `scripts/upload_rankings.py` sends a JSON
document to a configurable HTTP API. The API URL can be set with `--url` or
`RANKINGS_API_URL`; the method defaults to `POST` and can be set with
`--method` or `RANKINGS_API_METHOD` (`POST`, `PUT`, or `PATCH`).

```sh
python3 scripts/upload_rankings.py rankings.json --url https://api.example.com/rankings
```

Custom headers can be provided as a JSON object with `--headers`, or through
`RANKINGS_API_HEADERS`. For credentials, load the variable from a local secret
manager rather than entering a literal token in a command or committing it:

```sh
python3 scripts/upload_rankings.py rankings.json --url https://api.example.com/rankings
```

The [RSVCUK-ranking desktop application](https://github.com/tobiasrowen/RSVCUK-ranking)
exports a versioned JSON document containing the ranking period, events, and
crew results. The uploader sends that document unchanged; see the full schema
and API reference in [the uploader documentation](../scripts/README.md).

Once Supabase is configured, the public Results page displays the latest
versioned JSON upload and offers it for download. Until the first JSON upload,
it falls back to this CSV file. The JSON table includes an event selector for
each crew. GitHub Pages itself cannot receive HTTP uploads; the Supabase Edge
Function handles authenticated publishing. See
[the uploader documentation](../scripts/README.md) for deployment and account
setup.
