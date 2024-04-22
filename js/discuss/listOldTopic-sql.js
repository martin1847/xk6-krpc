import sql from 'k6/x/sql';

const dbuser=__ENV.DBUSER||"discuss0"
const dbhost=__ENV.DBHOST||"mysql-primary.internal.example"
const dbpwd=__ENV.DBPWD||dbuser
const dbname=__ENV.DBNAME||dbuser
const port=__ENV.DBPORT||3306

const db = sql.open('mysql', dbuser+':'+dbpwd+'@tcp('+dbhost+':'+port+')/'+dbname);

export function setup() {
    console.log("setup -> "+dbhost)
}

export function teardown() {
    db.close();
}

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

/**
 *      
 * iteration_duration...: avg=25.64ms min=32.26µs med=4.29ms max=300.77ms p(90)=91.06ms p(95)=93.05ms
     iterations...........: 508222 4235.037622/s
     vus..................: 1      min=1         max=99 
     vus_max..............: 100    min=100       max=100
time="2022-05-18T09:05:31Z"

 * 
 */
export default function () {

    let results = sql.query(db, 
        "SELECT id, uid, nickname, like_cnt , reply_cnt , chap_id , chap_name , create_ts , cont ,top_n FROM topic_0035 WHERE chap_id like concat(?,'%') AND biz_code = ? order by id desc LIMIT 10"
        , "1-14-1-", "find");
    if(`${__ITER}` == "0"){
        for (const row of results) {
            console.log('id = '+ row.id )
            //+" , cont ="+ String.fromCodePoint(...row.cont))
        // Convert array of ASCII integers into strings. See https://github.com/grafana/xk6-sql/issues/12
        }
    }
}
// keep connection made by VU
// let vuClients = {};
//export default function () {
// const k6VuId = `k6-vu-${__VU}`;
// let client;
// if (k6VuId in vuClients) {
//     client = vuClients[k6VuId];
// } else {
//     client = btrpc.connect({
//         addr: 'example.demoapi.com'
//     });
// }
//}