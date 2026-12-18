import json
import unittest
from unittest.mock import patch

from scripts.upload_rankings import load_upload_inputs, upload_rankings_json


class UploadRankingsJsonTests(unittest.TestCase):
    @patch("scripts.upload_rankings.urllib.request.urlopen")
    def test_posts_json_and_returns_response(self, urlopen):
        response = urlopen.return_value.__enter__.return_value
        response.status = 201
        response.read.return_value = b'{"ok":true}'
        document = {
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
        }

        status, body = upload_rankings_json(
            "https://example.com/rankings",
            "post",
            document,
            headers={"Authorization": "Bearer token"},
        )

        request = urlopen.call_args.args[0]
        self.assertEqual(status, 201)
        self.assertEqual(body, '{"ok":true}')
        self.assertEqual(request.get_method(), "POST")
        self.assertEqual(json.loads(request.data), document)
        self.assertEqual(request.get_header("Authorization"), "Bearer token")
        self.assertEqual(urlopen.call_args.kwargs["timeout"], 20)

    def test_rejects_managed_headers(self):
        with self.assertRaisesRegex(ValueError, "managed by the uploader"):
            upload_rankings_json(
                "https://example.com/rankings",
                "POST",
                {},
                headers={"Host": "example.com"},
            )

    def test_rejects_non_json_numbers(self):
        with self.assertRaisesRegex(ValueError, "not valid JSON"):
            upload_rankings_json(
                "https://example.com/rankings",
                "POST",
                {"score": float("nan")},
            )


class LoadUploadInputsTests(unittest.TestCase):
    def test_reads_document_and_custom_headers(self):
        from pathlib import Path
        from tempfile import TemporaryDirectory

        with TemporaryDirectory() as directory:
            document_path = Path(directory) / "rankings.json"
            document_path.write_text('{"rankings":[]}', encoding="utf-8")

            document, headers = load_upload_inputs(
                document_path,
                '{"Authorization":"Bearer token"}',
            )

        self.assertEqual(document, {"rankings": []})
        self.assertEqual(headers, {"Authorization": "Bearer token"})

    def test_rejects_non_object_headers(self):
        from pathlib import Path
        from tempfile import TemporaryDirectory

        with TemporaryDirectory() as directory:
            document_path = Path(directory) / "rankings.json"
            document_path.write_text("[]", encoding="utf-8")

            with self.assertRaisesRegex(ValueError, "Custom headers must be a JSON object"):
                load_upload_inputs(document_path, "[]")


if __name__ == "__main__":
    unittest.main()
