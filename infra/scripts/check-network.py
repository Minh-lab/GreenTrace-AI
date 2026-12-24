import json, subprocess, urllib.request, socket
from pathlib import Path

def output(*args):
    return subprocess.check_output(args, text=True).strip()

for org, units in [('cooporg',['COOP_01']),('supplyorg',['SOCHE_A','SOCHE_B']),('regulatororg',['REG_01'])]:
    peer = 'peer0.'+org
    assert 'greentrace' in output('docker','exec',peer,'peer','channel','list').splitlines()
    print(peer, 'joined greentrace')
    for unit in units:
        for file in ['cert','key','tls']:
            assert (Path(__file__).resolve().parents[1]/'identities'/unit/(file+'.pem')).stat().st_size
with urllib.request.urlopen('http://127.0.0.1:5001/api/v0/version', data=b'',timeout=10) as response:
    print('Kubo',json.load(response)['Version'])
with socket.create_connection(('127.0.0.1',5432),5):
    print(output('docker','exec','-e','PGPASSWORD=greentrace','greentrace-postgres','psql','-h','127.0.0.1','-U','greentrace','-c','select version()'))
