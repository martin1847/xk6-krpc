import btrpc from 'k6/x/btrpc';

const client = btrpc.connect({
    host: 'example.demoapi.com',
    cid: "test-k6",
    cmeta: "111",
    token: "11111"
});
export function teardown() {
    client.close();
}

export default function () {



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