import btrpc from 'k6/x/btrpc';
import { check, group, sleep } from 'k6';


const client = btrpc.connect({
    host: 'wy.demoapi.com',
});


export const options = {
  stages: [
    { duration: '2s', target: 5 }, // simulate ramp-up of traffic from 1 to 100 users over 5 minutes.
    { duration: '5s', target: 10 }, // stay at 100 users for 10 minutes
    { duration: '1s', target: 0 }, // ramp-down to 0 users
  ],
  thresholds: {
    'grpc_req_duration': ['p(99)<1500'], // 99% of requests must complete below 1.5s
  },
};



export function teardown() {
    client.close();
}

export default function () {
	var token=`${__ENV.TOKEN}`;
	if(token === 'undefined'){
		token='***REMOVED***';
	}
	var cid=`${__ENV.CID}`;
	if(cid === 'undefined'){
		cid='w-0b4e0a3d352a96a46368220cf62e06fc';
	}
	
    let rpcResult = client.call("/discuss/Topic/listNewReply",
        {"lastKey":0,"size":5,"id":1840531812450304,"chapId":"72-1-1-1"},
		{"c-id":cid,"authorization": "Bearer "+token});

	check(rpcResult, {
    'main page status was 0': (res) => res.code === 0,
	});
}
