package krpc

import (
	"crypto/tls"
	"fmt"
	"log"
	"strconv"

	"go.k6.io/k6/js/common"
	"go.k6.io/k6/js/modules"
	"go.k6.io/k6/metrics"
	grpc "google.golang.org/grpc"
	"google.golang.org/grpc/credentials"
	"google.golang.org/grpc/credentials/insecure"
)

// Register the extension on module initialization, available to
// import from JS as "k6/x/krpc".
func init() {
	modules.Register("k6/x/krpc", New())
}

const (
	defaultProtocol = "tcp"
	defaultTimeout  = "10s"
)

type (
	RootModule struct{}

	// krpc is the k6 extension for a krpc client.
	// can be imported in the Javascript test file.
	RootInstance struct {
		vu      modules.VU
		metrics RpcMetrics
	}
)

func New() *RootModule {
	return &RootModule{}
}

// NewModuleInstance implements the modules.Module interface and returns
// a new instance for each VU.
func (*RootModule) NewModuleInstance(vu modules.VU) modules.Instance {
	var err error
	registry := vu.InitEnv().Registry
	m := RpcMetrics{}
	m.BytesProcessedTotal, err = registry.NewMetric("bytes_processed_total", metrics.Counter, metrics.Data)
	if err != nil {
		common.Throw(vu.Runtime(), err)
	}
	m.Not0Req, err = registry.NewMetric("grpc_not_0_req_total", metrics.Counter)

	m.BytesProcessedPerSeconds, err = registry.NewMetric("bytes_processed_per_second", metrics.Trend, metrics.Data)
	return &RootInstance{vu: vu, metrics: m}
}

func (s *RootInstance) Exports() modules.Exports {
	return modules.Exports{Default: s}
}

// json 转换必须大写，js里面小写
type Options struct {
	Host  string
	Token string
	Cid   string
	Cmeta string
	Port  int
}

type RpcMetrics struct {
	BytesProcessedTotal      *metrics.Metric
	BytesProcessedPerSeconds *metrics.Metric
	Not0Req                  *metrics.Metric
}

type Client struct {
	conn    *grpc.ClientConn
	addr    string
	cli     GrpcClient
	vu      modules.VU
	headers map[string]string
	metrics RpcMetrics
}

type RpcResult struct {
	Code    int32
	Message string
	Data    interface{}
}

// Ensure the interfaces are implemented correctly.
var (
	_ modules.Instance = &RootInstance{}
	_ modules.Module   = &RootModule{}
)

// client provides a constructor interface for the Config for the Javascript runtime
// ```js
// import krpc from 'k6/x/krpc';
// const client = krpc.connect({})
// ```
func (r *RootInstance) Connect(opts *Options) *Client {
	rt := r.vu.Runtime()
	if opts.Host == "" {
		common.Throw(rt, fmt.Errorf("host must not be null"))
		return nil
	}

	var headers = make(map[string]string)
	var logHeader = ""
	if opts.Cid != "" {
		headers["c-id"] = opts.Cid
		logHeader += "c-id:" + opts.Cid
	}

	if opts.Cmeta != "" {
		headers["c-meta"] = opts.Cmeta
		logHeader += ", c-meta:" + opts.Cmeta
	}

	if opts.Token != "" {
		headers["authorization"] = "Bearer " + opts.Token
		logHeader += ", authorization:Bearer len->" + strconv.Itoa(len(opts.Token))
	}

	if opts.Port <= 0 {
		opts.Port = 443
	}

	var tcred credentials.TransportCredentials
	if opts.Port == 443 { //|| opts.TLS
		tcred = credentials.NewTLS(&tls.Config{InsecureSkipVerify: true})
	} else {
		tcred = insecure.NewCredentials()
	}
	var addr = opts.Host + ":" + strconv.Itoa(opts.Port)
	conn, err := grpc.Dial(addr, grpc.WithTransportCredentials(tcred))
	if err != nil {
		log.Fatalf("did not connect: %v", err)
		common.Throw(rt, err)
	}
	// var b, jr = json.Marshal(rt)
	// if jr != nil {
	// 	common.Throw(rt, jr)
	// }
	log.Println("✓ open : "+addr+" {", logHeader+" }")

	return &Client{vu: r.vu, metrics: r.metrics,
		conn: conn,
		addr: addr, headers: headers,
		cli: NewGrpcClient(conn)}
}
