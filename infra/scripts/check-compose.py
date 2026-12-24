"""Verify the local application stack, without modifying any ledger records."""
import json, subprocess
from pathlib import Path
from urllib.request import Request, urlopen
root = Path(__file__).resolve().parents[2]
def compose(*args):
    return subprocess.check_output(['docker','compose',*args],cwd=root,text=True)
assert (root/'compose.yaml').exists(), 'Missing root Compose entrypoint'
config=json.loads(compose('config','--format','json'))
assert config['name']=='greentrace'
assert 'chaincode-greentrace' in config['services']
for service in ['frontend','backend','ai-service']:
    assert config['services'][service]['ports'][0]['host_ip']=='127.0.0.1'
    assert json.loads(compose('ps','--format','json',service))['Health']=='healthy',service
origin='http://localhost:3001'
assert b'GreenTrace' in urlopen(origin+'/login',timeout=15).read()
assert json.load(urlopen('http://127.0.0.1:8000/health',timeout=15))['status']=='ok'
req=Request('http://127.0.0.1:4000/api/public/trace/RC-COOP01-20261115-01',headers={'Origin':origin})
with urlopen(req,timeout=30) as r:
    assert r.headers['Access-Control-Allow-Origin']==origin
    assert json.load(r)['integrityStatus']=='VALID'
print('PASS GreenTrace Compose: UI, CORS, API, AI and seeded trace')
