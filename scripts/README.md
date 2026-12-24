# Rankings uploader

The uploader is compatible with the JSON export from the
[RSVCUK-ranking desktop application](https://github.com/tobiasrowen/RSVCUK-ranking).
Its version 1 document has this shape:

```json
{
  "schemaVersion": 1,
  "generatedAt": "2026-12-18",
  "rankingPeriod": {
    "startDate": "2024-12-18",
    "endDate": "2026-12-18"
  },
  "eventCount": 1,
  "events": [
    {
      "name": "Example Regatta",
      "grade": "Grade 1",
      "endDate": "2026-12-18"
    }
  ],
  "rankings": [
    {
      "rank": 1,
      "crew": "Crew One",
      "points": 10,
      "eventResults": [
        {
          "position": 1,
          "points": 10
        }
      ]
    }
  ]
}
```

The `events` array contains event name, grade, and end date. Each ranking has
its position, crew, total points, and one `eventResults` entry per event; an
entry is either `null` or an object containing `position` and `points`. The
uploader sends this document unchanged. The receiving API must implement the
same schema and accept the configured HTTP method and headers.

## HTTP API

The reusable Python function is `scripts.upload_rankings.upload_rankings_json`:

```python
from scripts.upload_rankings import RankingsUploadError, upload_rankings_json

try:
    status, response_body = upload_rankings_json(
        "https://api.example.com/rankings",
        "POST",
        {
            "schemaVersion": 1,
            "generatedAt": "2026-12-18",
            "rankingPeriod": {
                "startDate": "2024-12-18",
                "endDate": "2026-12-18",
            },
            "eventCount": 1,
            "events": [{
                "name": "Example Regatta",
                "grade": "Grade 1",
                "endDate": "2026-12-18",
            }],
            "rankings": [{
                "rank": 1,
                "crew": "Crew One",
                "points": 10,
                "eventResults": [{"position": 1, "points": 10}],
            }],
        },
        headers={"x-rankings-upload-token": "YOUR_RANDOM_TOKEN"},
        timeout=20,
    )
except (ValueError, RankingsUploadError) as error:
    print(f"Upload failed: {error}")
else:
    print(status, response_body)
```

Arguments:

* `url`: an HTTP or HTTPS URL without embedded user credentials.
* `method`: `POST`, `PUT`, or `PATCH`; matching is case-insensitive.
* `document`: a Python value serializable as JSON. Non-finite numbers such as
  `NaN` are rejected.
* `headers`: optional dictionary of single-line string header names and values.
  The uploader sets `Accept` and `Content-Type`; connection-management headers
  are reserved.
* `timeout`: request timeout in seconds (default `20`).

The function returns `(HTTP status, response body)` for a successful 2xx
response. It raises `ValueError` for invalid input and `RankingsUploadError`
for HTTP, network, or timeout failures. At most the first 4096 response bytes
are returned in the body.

## Command line

```sh
python3 scripts/upload_rankings.py rankings.json --url https://api.example.com/rankings
```

The method defaults to `POST`. Set `--method` to `POST`, `PUT`, or `PATCH`;
custom headers are a JSON object passed with `--headers`:

```sh
python3 scripts/upload_rankings.py rankings.json \
  --url https://api.example.com/rankings \
  --method PUT \
  --headers '{"x-rankings-upload-token":"YOUR_RANDOM_TOKEN"}'
```

Alternatively, configure `RANKINGS_API_URL`, `RANKINGS_API_METHOD`, and
`RANKINGS_API_HEADERS`. Avoid putting credentials directly in shell history or
committing them to the repository.

## Desktop GUI

Launch the local uploader window with:

```sh
python3 -m scripts.upload_rankings_gui
```

Export a JSON file from RSVCUK-ranking, then choose that file, enter the
receiving API endpoint, select the method, and supply any required headers as a
JSON object. Alternatively, use the ranking application's built-in "Upload
Rankings to Website" action with the same endpoint settings. The URL, method,
and headers fields are prefilled from the corresponding environment variables
when set. The headers field is masked by default. The GUI uses the same HTTP
API and validation as the command-line uploader. It requires Python's Tkinter
GUI package (on some Linux distributions this is provided separately as
`python3-tk`).

## Website rankings publication

The public Results page reads rankings from Supabase when configured and falls
back to `data/national-rankings.csv` until the first JSON upload. GitHub Pages
is static; the Supabase database and Edge Function receive uploads.

The Members page and its login interface are temporarily removed while the
planned MySportsClub site is being set up. See
[the Members section README](../members%20section%20read%20me.md).

### Configure and deploy

1. Create a Supabase project.
2. Install the Supabase CLI and link this repository to the project:

   ```sh
   supabase login
   supabase link --project-ref YOUR_PROJECT_REF
   supabase db push
   ```

3. In the Supabase dashboard's Edge Function secrets, set:
   * `RANKINGS_UPLOAD_TOKEN` to a randomly generated, high-entropy token.
   * `ALLOWED_ORIGINS` to `https://rsventureconnectuk.co.uk`.
   * `RANKINGS_SUPABASE_SECRET_KEY` to the project's secret key.

   Generate the upload token locally with `openssl rand -hex 32` and enter its
   output directly into Supabase. Never put the upload token or secret key in
   the repository or browser configuration. Then deploy the function:

   ```sh
   supabase functions deploy upload-rankings
   ```

   The function authorizes uploads only with the
   `x-rankings-upload-token` header used by the ranking application's
   built-in uploader. It validates the version 1 document before replacing
   the published ranking. The service-role key is only used inside Supabase
   and must never be copied into the website or desktop application.

4. Set `url` and `anonKey` in `supabase-config.js` to the project's URL and
   publishable key. This public key is safe to expose because database writes
   are restricted by RLS and the Edge Function.
5. Deploy the website. For the ranking application's uploader, set the
   endpoint to `https://YOUR_PROJECT_REF.supabase.co/functions/v1/upload-rankings`,
   choose `POST`, and add
   `{"x-rankings-upload-token":"YOUR_RANDOM_TOKEN"}` as the custom headers.

Never put the upload token or a Supabase secret/service key in
`supabase-config.js`.
