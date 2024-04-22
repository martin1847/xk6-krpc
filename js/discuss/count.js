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
 * 
 *    data_received..........: 76 kB   632 B/s
     data_sent..............: 1.3 MB  11 kB/s
     grpc_not_0_req_total...: 0       0/s
   ✓ grpc_req_duration......: avg=345.02ms min=4.5ms   med=309.65ms max=994.95ms p(90)=600.44ms p(95)=694.67ms
     iteration_duration.....: avg=345.13ms min=55.04µs med=309.76ms max=995.02ms p(90)=600.57ms p(95)=694.81ms
     iterations.............: 37907   315.879836/s
     vus....................: 1       min=1        max=99 
     vus_max................: 100     min=100      max=100
     
 */
export default function () {

  let rpcResult = client.call(
    "/discuss/Topic/count",
  {"chapId":"1-14-1-1","parent":true});
  if(`${__ITER}` == "0"){
    console.log(JSON.stringify(rpcResult))
  }
  check(rpcResult, {
    'main page status was 0': (res) => res.code === 0,
  });
}
