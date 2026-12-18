"""pip install -r scripts/requirements-data.txt; python scripts/validate-catalog-schema.py"""
import copy, json, os, sys
from pathlib import Path
if os.environ.get('SHILIN_SCHEMA_TOOLS'):
    sys.path.insert(0, os.environ['SHILIN_SCHEMA_TOOLS'])
from jsonschema import Draft202012Validator, FormatChecker
root = Path(__file__).resolve().parent.parent
schema = json.loads((root / 'data/schemas/place.schema.json').read_text(encoding='utf-8'))
records = json.loads((root / 'catalog/places.json').read_text(encoding='utf-8'))
Draft202012Validator.check_schema(schema)
validator = Draft202012Validator(schema, format_checker=FormatChecker())
for record in records:
    validator.validate(record)
bad = []
r = copy.deepcopy(records[0]); r['id'] = 'rank-1'; bad.append(r)
r = copy.deepcopy(records[0]); r['location']['geo']['value'] = {'latitude': 848, 'longitude': 469}; bad.append(r)
r = copy.deepcopy(records[0]); r['prices']['value'] = [{'itemName': 'example', 'currency': 'TWD', 'amount': -10, 'unit': 'portion'}]; bad.append(r)
r = copy.deepcopy(records[0]); r['openingHours']['observedOn'] = '2026-02-30'; bad.append(r)
r = copy.deepcopy(records[0]); del r['paymentMethods']; bad.append(r)
for record in bad:
    assert not validator.is_valid(record), 'Invalid fixture unexpectedly accepted'
print(json.dumps({'schema': '2020-12', 'recordsValid': len(records), 'invalidFixturesRejected': len(bad)}))
