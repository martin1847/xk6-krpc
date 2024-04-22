import sql from 'k6/x/sql';

const dbuser=__ENV.DBUSER||"wy"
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

export default function () {

    let results = sql.query(db, "SELECT * FROM `user_info` WHERE `id` = ?;", "69887772860420");
    for (const row of results) {
        console.log('id:'+row.id + ',nickname:'+String.fromCharCode(...row.nickname))

      // Convert array of ASCII integers into strings. See https://github.com/grafana/xk6-sql/issues/12
    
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