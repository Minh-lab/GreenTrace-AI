"""Read-only checks on a seeded lot. CLI duration includes docker exec overhead."""
from network import ORGS, peer
from pathlib import Path
from time import perf_counter
from datetime import datetime, timezone
from urllib.request import urlopen
from hashlib import sha256
import json

specs = Path(__file__).resolve().parents[2] / 'specs'
batch = 'RC-COOP01-20261115-01'
report = {'utc': datetime.now(timezone.utc).isoformat(), 'batchId': batch,
          'dockerExecQueryMs': {}, 'ipfs': {}}
with urlopen('http://127.0.0.1:4000/api/public/trace/' + batch, timeout=30) as response:
    trace = json.load(response)
assert trace['integrityStatus'] == 'VALID' and trace['status'] == 'ON_SALE'
for org, (_, units) in ORGS.items():
    start = perf_counter()
    result = peer(org, 'chaincode', 'query', '-C', 'greentrace', '-n', 'greentrace',
                  '-c', json.dumps({'Args': ['QueryBatchHistory', batch]}), unit=units[0])
    report['dockerExecQueryMs'][org] = round((perf_counter()-start)*1000, 2)
    asset = json.loads(result)
    assert asset['history'] and all(trace[k] == v for k,v in asset.items()), org
    assert report.setdefault('history', asset['history']) == asset['history']
    print(org, asset['status'], len(asset['history']), report['dockerExecQueryMs'][org])
q = trace['qualityGrade']
for cid, name in [(q['imageCid'], 'demo-images/rau-tuoi-loai1.jpg'),
                  (q['gradcamCid'], 'artifacts/ai-gradcam-rau-tuoi-loai1.png'),
                  (trace['certificates'][0]['pdfCid'], 'demo-images/vietgap-mau.pdf'),
                  (trace['gardenImageCid'], 'demo-images/vuon-rau-mau.jpg')]:
    url = 'http://localhost:8080/ipfs/' + cid
    # curl resolves Kubo's *.ipfs.localhost redirects on Windows without external DNS.
    from subprocess import check_output
    data = check_output(['curl.exe', '-fsSL', '--max-time', '20', url])
    assert data == (specs/name).read_bytes(), name
    report['ipfs'][name] = {'url': url, 'bytes': len(data), 'sha256': sha256(data).hexdigest()}
    print(name, len(data))
(specs/'artifacts/fabric-ipfs.json').write_text(json.dumps(report, indent=2), encoding='utf8')
