from network import ORGS, peer
import json

for org in ORGS:
    result = json.loads(peer(org,'lifecycle','chaincode','querycommitted','--channelID','greentrace','--name','greentrace','--output','json'))
    print(org,result['version'],result['approvals'])
    assert result['version']=='1.0' and len(result['approvals'])==3 and all(result['approvals'].values())
