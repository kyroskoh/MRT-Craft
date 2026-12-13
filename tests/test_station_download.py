"""Regression coverage for official dataset access, renewal and failed writes."""
import importlib.util
import io
import json
import tempfile
import unittest
import urllib.error
from pathlib import Path
from unittest.mock import patch

spec = importlib.util.spec_from_file_location('maintenance', Path(__file__).resolve().parents[1] / 'scripts/update-stations.py')
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)
DATASET = 'd_9a6bdc9d93bd041eb0cfbb6a8cb3248f'
SIGNED = 'https://s3.ap-southeast-1.amazonaws.com/blobs.data.gov.sg/stations.geojson?signature=secret'
GEOJSON = {'type': 'FeatureCollection', 'features': [{'type': 'Feature', 'properties': {}, 'geometry': {'type': 'Point', 'coordinates': [103.8, 1.3]}}]}

def response(value):
    return io.BytesIO(json.dumps(value).encode())

def poll(url=SIGNED):
    return response({'code': 0, 'data': {'url': url}})

def forbidden():
    return urllib.error.HTTPError(SIGNED, 403, 'Forbidden', {}, None)

class DownloadTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.target = Path(self.temp.name) / 'data.geojson'
        self.target.write_text('original')
        self.sleep = patch.object(m.time, 'sleep').start()
        self.addCleanup(patch.stopall)

    def test_headers_and_success(self):
        with patch.object(m.urllib.request, 'urlopen', side_effect=[poll(), response(GEOJSON)]) as get:
            m.download_dataset(DATASET, self.target)
        self.assertEqual(json.loads(self.target.read_bytes()), GEOJSON)
        requests = [call.args[0] for call in get.call_args_list]
        self.assertTrue(all('MRT-Craft' in r.get_header('User-agent') for r in requests))
        self.assertEqual(requests[0].get_header('Accept'), 'application/json')
        self.sleep.assert_not_called()

    def test_403_renews_signed_link(self):
        renewed = SIGNED.replace('secret', 'renewed')
        with patch.object(m.urllib.request, 'urlopen', side_effect=[poll(), forbidden(), poll(renewed), response(GEOJSON)]) as get:
            m.download_dataset(DATASET, self.target)
        urls = [call.args[0].full_url for call in get.call_args_list]
        self.assertIn('?requestId=', urls[2])
        self.assertEqual(urls[3], renewed)
        self.sleep.assert_called_once_with(15)

    def test_api_403_and_pending_are_retried(self):
        with patch.object(m.urllib.request, 'urlopen', side_effect=[forbidden(), response({'code': 0, 'data': {}}), poll(), response(GEOJSON)]):
            m.download_dataset(DATASET, self.target)
        self.assertEqual(self.sleep.call_count, 2)

    def test_rate_limit_and_connection_failure_are_retried(self):
        error = urllib.error.HTTPError(SIGNED, 429, 'Too Many Requests', {}, None)
        with patch.object(m.urllib.request, 'urlopen', side_effect=[error, urllib.error.URLError('offline'), poll(), response(GEOJSON)]):
            m.download_dataset(DATASET, self.target)
        self.assertEqual(json.loads(self.target.read_bytes()), GEOJSON)

    def test_persistent_403_is_bounded_and_redacted(self):
        with patch.object(m.urllib.request, 'urlopen', side_effect=[forbidden(), forbidden(), forbidden()]) as get:
            with self.assertRaises(RuntimeError) as failure:
                m.download_dataset(DATASET, self.target)
        self.assertEqual(get.call_count, 3)
        self.assertIn(DATASET, str(failure.exception))
        self.assertIn('HTTP 403', str(failure.exception))
        self.assertNotIn('signature', str(failure.exception))
        self.assertEqual(self.target.read_text(), 'original')

    def test_bad_response_does_not_replace_existing_data(self):
        for bad in [{'type': 'FeatureCollection', 'features': []}, {'error': 'denied'}]:
            with self.subTest(bad=bad), patch.object(m.urllib.request, 'urlopen', side_effect=[poll(), response(bad)]):
                with self.assertRaises(ValueError):
                    m.download_dataset(DATASET, self.target)
                self.assertEqual(self.target.read_text(), 'original')

    def test_untrusted_host_or_invalid_id_does_not_download(self):
        for url in ['http://s3.amazonaws.com/file', 'https://evil.example/file', 'https:///file']:
            with self.subTest(url=url), patch.object(m.urllib.request, 'urlopen', return_value=poll(url)) as get:
                with self.assertRaises(ValueError):
                    m.download_dataset(DATASET, self.target)
                self.assertEqual(get.call_count, 1)
        with patch.object(m.urllib.request, 'urlopen') as get:
            with self.assertRaises(ValueError):
                m.download_dataset('invalid', self.target)
            get.assert_not_called()

if __name__ == '__main__':
    unittest.main()
