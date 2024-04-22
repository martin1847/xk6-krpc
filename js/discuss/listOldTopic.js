import btrpc from 'k6/x/btrpc';
import { check, group, sleep } from 'k6';

const defaultCid = 'drpcurl-client.internal.example';
const defaultToken = "***REMOVED***";
var host = 'wy.demoapi.com',port = 443;

if(__ENV.CI_PIPELINE_ID){
  host = 'discuss.discuss',
  port = 50051;
}
const client = btrpc.connect({
  host: host,
  port: port,
  cid: __ENV.CID || defaultCid,
  token: __ENV.TOKEN || defaultToken
});


export const options = {
  stages: [
    { duration: '15s', target: 25 }, // simulate ramp-up of traffic from 1 to N users over 5 minutes.
    { duration: '30s', target: 50 }, // stay 
    { duration: '60s', target: 100 }, // stay 
    { duration: '15s', target: 0 }, // ramp-down to 0 users
  ],
  thresholds: {
    'grpc_req_duration': ['p(95)<500'],
    'grpc_req_duration': ['p(99)<1000'],
  },
};



export function teardown() {
  client.close();
}

/**
 *     checks.................: 100.00% ✓ 32851      ✗ 0    
     data_received..........: 89 MB   742 kB/s
     data_sent..............: 1.5 MB  12 kB/s
     grpc_not_0_req_total...: 0       0/s
   ✓ grpc_req_duration......: avg=398.03ms min=5.57ms med=399.53ms max=1.09s p(90)=699ms    p(95)=791.05ms
     iteration_duration.....: avg=398.25ms min=57.7µs med=399.77ms max=1.09s p(90)=699.23ms p(95)=791.28ms
     iterations.............: 32850   273.733564/s
     vus....................: 1       min=1        max=99 
     vus_max................: 100     min=100      max=100
     
 */
export default function () {

  let rpcResult = client.call("/discuss/Topic/listOld",
    { "chapId": "1-14-1-1", "parent": true, "size": 10 });

  if(`${__ITER}` == "0"){
    console.log(JSON.stringify(rpcResult.code))
  }
  check(rpcResult, {
    'main page status was 0': (res) => res.code === 0,
  });
}
