import gzip, io, json, tarfile, hashlib
from network import ORGS, run, peer, Path

ORDER = ['-o','orderer.greentrace.local:7050','--tls','--cafile','/network/orderer.pem']
ENDORSERS = []
for org,(port,_) in ORGS.items():
    ENDORSERS += ['--peerAddresses',f'peer0.{org}.greentrace.local:{port}','--tlsRootCertFiles',f'/network/{org}.pem']

def archive(files):
    buffer = io.BytesIO()
    with tarfile.open(fileobj=buffer,mode='w') as tar:
        for name,data in files.items():
            entry = tarfile.TarInfo(name)
            entry.size = len(data)
            tar.addfile(entry,io.BytesIO(data))
    return gzip.compress(buffer.getvalue(),mtime=0)

def deploy():
    label = 'greentrace_1.0'
    connection = {'address':'chaincode-greentrace:9999','dial_timeout':'10s','tls_required':False}
    metadata = {'type':'ccaas','label':label,'path':''}
    code = archive({'connection.json':json.dumps(connection).encode()})
    package = archive({'metadata.json':json.dumps(metadata).encode(),'code.tar.gz':code})
    Path('runtime/greentrace.tgz').write_bytes(package)
    ccid = label+':'+hashlib.sha256(package).hexdigest()
    Path('runtime/cc.env').write_text('CORE_CHAINCODE_ID='+ccid+'\n')
    lifecycle = ['lifecycle','chaincode']
    definition = ['--channelID','greentrace','--name','greentrace','--version','1.0','--sequence','1']
    for org in ORGS:
        if ccid not in peer(org,*lifecycle,'queryinstalled'):
            peer(org,*lifecycle,'install','/network/greentrace.tgz')
        print(org,peer(org,*lifecycle,'queryinstalled'))
        try:
            approved = peer(org,*lifecycle,'queryapproved','-C','greentrace','-n','greentrace','--sequence','1','-O','json')
        except RuntimeError:
            approved = ''
        if ccid not in approved:
            peer(org,*lifecycle,'approveformyorg',*definition,*ORDER,'--package-id',ccid,'--waitForEvent')
    if 'Name: greentrace,' not in peer('cooporg',*lifecycle,'querycommitted','-C','greentrace'):
        peer('cooporg',*lifecycle,'commit',*definition,*ORDER,*ENDORSERS,'--waitForEvent')
    print(peer('cooporg',*lifecycle,'querycommitted','-C','greentrace','-n','greentrace'))
    run('docker','compose','up','-d','--wait','--build','chaincode-greentrace')

if __name__ == '__main__':
    deploy()
