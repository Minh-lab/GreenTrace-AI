"""Local Fabric 2.5 network. Run via up.ps1 from any directory."""
import os, shutil, subprocess, time, json
from pathlib import Path

os.chdir(Path(__file__).resolve().parents[1])
ORGS = {'cooporg':(7051,['COOP_01']), 'supplyorg':(9051,['SOCHE_A','SOCHE_B']), 'regulatororg':(11051,['REG_01'])}
TLS = Path('crypto/ordererOrganizations/greentrace.local/orderers/orderer.greentrace.local/tls')
BLOCK = 'runtime/greentrace.block'

def run(*cmd, retry=1):
    if str(cmd[0]).startswith('bin/'):
        cmd = (Path(cmd[0]).resolve(), *cmd[1:])
    for attempt in range(retry):
        p = subprocess.run(cmd, capture_output=True, encoding='utf8', errors='replace')
        if not p.returncode:
            return p.stdout.strip()
        if attempt+1 < retry:
            time.sleep(2)
    raise RuntimeError(p.stdout+p.stderr)

def peer(org,*args,unit=None,**kw):
    msp = '/users/'+unit if unit else '/admin'
    return run('docker','exec','-e','CORE_PEER_MSPCONFIGPATH='+msp,'peer0.'+org,'peer',*args,**kw)

def generate():
    Path('runtime').mkdir(exist_ok=True)
    if not Path('crypto').exists():
        run('bin/cryptogen.exe','generate','--config=crypto-config.yaml','--output=crypto')
    # Windows cryptogen emits separators that Linux peer MSPs cannot read.
    for cfg in Path('crypto').rglob('config.yaml'):
        text = cfg.read_text()
        if '\\' in text:
            cfg.write_text(text.replace('\\','/'))
    if not Path(BLOCK).exists():
        run('bin/configtxgen.exe','-configPath','.','-profile','GreenTrace','-channelID','greentrace','-outputBlock',BLOCK)
    shutil.copy(TLS/'ca.crt','runtime/orderer.pem')
    ssl = shutil.which('openssl') or r'C:\Program Files\Git\usr\bin\openssl.exe'
    for org, (_,units) in ORGS.items():
        domain = org+'.greentrace.local'
        root = Path('crypto/peerOrganizations')/domain
        ca = root/'ca'
        shutil.copy(root/'peers'/('peer0.'+domain)/'tls/ca.crt', 'runtime/'+org+'.pem')
        for unit in units:
            dest = Path('identities')/unit
            dest.mkdir(parents=True,exist_ok=True)
            key,cert = dest/'key.pem',dest/'cert.pem'
            if not cert.exists():
                attrs = json.dumps({'attrs':{'unitId':unit,'hf.EnrollmentID':unit}}).encode().hex(':')
                ext = Path('runtime')/(unit+'.cnf')
                ext.write_text('basicConstraints=critical,CA:FALSE\nkeyUsage=critical,digitalSignature\n1.2.3.4.5.6.7.8.1=DER:'+attrs+'\n')
                csr = Path('runtime')/(unit+'.csr')
                run(ssl,'genpkey','-algorithm','EC','-pkeyopt','ec_paramgen_curve:P-256','-out',key)
                run(ssl,'req','-new','-key',key,'-subj','/OU=client/CN='+unit,'-out',csr)
                run(ssl,'x509','-req','-in',csr,'-CA',next(ca.glob('*.pem')),'-CAkey',ca/'priv_sk','-days','1825','-extfile',ext,'-out',cert)
            shutil.copy('runtime/'+org+'.pem',dest/'tls.pem')
            msp = dest/'msp'
            shutil.copytree(root/'msp',msp,dirs_exist_ok=True)
            for folder,file in [('keystore',key),('signcerts',cert)]:
                (msp/folder).mkdir(exist_ok=True)
                shutil.copy(file,msp/folder/('priv_sk' if file==key else 'cert.pem'))

def up():
    generate()
    print(run('docker','compose','up','-d','--wait','--wait-timeout','120'))
    admin = ['-o','localhost:7053','--ca-file',TLS/'ca.crt','--client-cert',TLS/'server.crt','--client-key',TLS/'server.key']
    if 'greentrace' not in run('bin/osnadmin.exe','channel','list',*admin,retry=20):
        print(run('bin/osnadmin.exe','channel','join','--channelID','greentrace','--config-block',BLOCK,*admin))
    for org in ORGS:
        if 'greentrace' not in peer(org,'channel','list',retry=20):
            peer(org,'channel','join','-b','/network/greentrace.block')
        print(org,peer(org,'channel','list'))

if __name__ == '__main__':
    up()
