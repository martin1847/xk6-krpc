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
   *      iteration_duration...: avg=23.64ms min=27.85µs med=5.03ms max=393.85ms p(90)=91.09ms p(95)=93.23ms
     iterations...........: 550499 4587.376746/s
     vus..................: 21     min=1         max=99 
     vus_max..............: 100    min=100       max=100
     
   */
export default function () {

    let results = sql.query(db, 
        "select count(*) + IFNULL(sum(reply_cnt),0) as cnt from topic_0035 where chap_id like concat(?,'%') and biz_code= ?"
        , "1-14-1-", "find");
    if(`${__ITER}` == "0"){
        for (const row of results) {
            console.log('cnt(1-14-1) = '+ String.fromCharCode(...row.cnt))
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