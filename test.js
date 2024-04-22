import krpc from 'k6/x/krpc';
const client = krpc.connect({
    host: 'idemo.wangyuedaojia.com',
    cid: "k-test-k6",
    cmeta: "111",
    token: "11111"
});

console.log('client ',client)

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