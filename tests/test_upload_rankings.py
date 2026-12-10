import json
import unittest
from unittest.mock import patch

from scripts.upload_rankings import upload_rankings_json


class UploadRankingsJsonTests(unittest.TestCase):
    @patch("scripts.upload_rankings.urllib.request.urlopen")
    def test_posts_json_and_returns_response(self, urlopen):
        response = urlopen.return_value.__enter__.return_value
        response.status = 201
        response.read.return_value = b'{"ok":true}'

        status, body = upload_rankings_json(
            "https://example.com/rankings",
            "post",
            {"team": "RSVC"},
            headers={"Authorization": "Bearer token"},
        )

        request = urlopen.call_args.args[0]
        self.assertEqual(status, 201)
        self.assertEqual(body, '{"ok":true}')
        self.assertEqual(request.get_method(), "POST")
        self.assertEqual(json.loads(request.data), {"team": "RSVC"})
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


if __name__ == "__main__":
    unittest.main()
