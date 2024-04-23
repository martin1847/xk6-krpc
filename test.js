import krpc from 'k6/x/krpc';
const client = krpc.connect({
    host: 'idemo.wangyuedaojia.com',
    cid: "k-test-k6",
    cmeta: "111",
    token: "11111"
});

console.log('client ',client)

export const options = {
    vus: 50,
    duration: '10s',
    // stages: [
    //     { duration: '30s', target: 20 },
    //     { duration: '1m30s', target: 10 },
    //     { duration: '20s', target: 0 },
    //   ],
};

export function teardown() {
    client.close();
}

export default function () {


    if (__ITER == 0) {
        // client.connect(GRPC_ADDR, { plaintext: true });
        console.log("__ITER == 00000000000")
    }

    let rpcResult = client.call("/demo-java-server/Demo/hello",
        {
            name: "jsk6", age: 54
        }
    );//{"c-id":"test","Authtor":"token"});
    const k6iter = `k6-iter-id-${__VU}:${__ITER}`
    if(`${__ITER}` == "1"){
        console.log(k6iter)
        console.log(JSON.stringify(rpcResult))
    }
    // client.close()

}