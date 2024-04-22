package krpc

import (
	context "context"
	"encoding/json"
	"errors"
	"fmt"
	"strconv"
	"strings"
	"time"

	"go.k6.io/k6/metrics"
	"google.golang.org/grpc/metadata"
)

// Set the reqJson: map[string]interface {}
// url3 /app/service/method
func (c *Client) Call(url3 string, reqJson any, headers map[string]string) (*RpcResult, error) {
	//log.Println("Invoke "+method+" : %v", reflect.TypeOf(reqJson))
	b, err := json.Marshal(reqJson)
	md := metadata.New(c.headers)
	for param, strval := range headers {
		md.Append(param, strval)
	}

	ctx, cancel := context.WithTimeout(context.Background(), time.Minute)
	defer cancel()
	begin := time.Now()

	r, err := c.cli.Call(url3, metadata.NewOutgoingContext(ctx, md),
		&InputProto{Utf8: string(b)})
	if err != nil {
		// 	Code:     int32(status.Code(err)), Message:  err.Error()}
		return nil, fmt.Errorf("Error Invoke "+url3+" : %v", err)
	}
	ds := time.Now().Sub(begin)

	var res = &RpcResult{Code: r.GetC()}
	var revLen = 0
	if res.Code == 0 {
		var f interface{}
		var revb = []byte(r.GetUtf8())
		json.Unmarshal(revb, &f)
		revLen = len(revb)
		res.Data = f
	} else {
		res.Message = r.GetM()
	}
	return res, c.ReportMetricsFromStats(url3, ds, len(b), revLen, int(r.GetC()))
}

// Close will close the client gRPC connection
func (c *Client) Close() error {
	if c.conn == nil {
		return nil
	}
	err := c.conn.Close()
	c.conn = nil

	return err
}

func (c *Client) ReportMetricsFromStats(url3 string, ds time.Duration, sentB, recvB, code int) error {
	state := c.vu.State()
	tags := state.Tags.GetCurrentValues().Tags
	parts := strings.Split(url3, "/")
	if state.Options.SystemTags.Has(metrics.TagURL) {
		// ModifyUrl := func(tagsAndMeta *metrics.TagsAndMeta){
		// 	tagsAndMeta.Tags["url"] = url3

		// }
		// state.Tags.Modify(&ModifyUrl)
		tags = tags.With("url", url3)
		// tags["group"] = parts[1]
	}
	if state.Options.SystemTags.Has(metrics.TagService) {
		// tags["service"] = parts[2]
		tags = tags.With("service", parts[2])
	}
	if state.Options.SystemTags.Has(metrics.TagMethod) {
		// tags["method"] = parts[3]
		tags = tags.With("method", parts[3])
	}

	//Tags := metrics.NewSampleTags(tags)
	//[group:demo-java-server method:hello scenario:default service:Demo url:/demo-java-server/Demo/hello]
	//log.Println("reportMetricsFromStats "+url3+" : %v", tags)

	ctx := c.vu.Context()
	if ctx == nil {
		return errors.New("context is nil")
	}
	now := time.Now()
	var not0 = 0
	if recvB == 0 {
		not0 = 1
	}
	// state.BuiltinMetrics.DataReceived.Sink.Add(
	// 	metrics.Sample{Tags: Tags, Metric: &metrics.Metric{}, Value: float64(len(revb)), Time: time.Now()},
	// )
	if state.Options.SystemTags.Has(metrics.TagStatus) {
		// tags["status"] = strconv.Itoa(code)
		tags = tags.With("status", strconv.Itoa(code))
	}

	// mTags := map[string]string(tags)
	// sampleTags := metrics.IntoSampleTags(&tags)
	// state.BuiltinMetrics.
	meta := state.Tags.GetCurrentValues().Metadata
	metrics.PushIfNotDone(ctx, state.Samples, metrics.ConnectedSamples{

		Samples: []metrics.Sample{
			{Time: now,
				TimeSeries: metrics.TimeSeries{
					Metric: state.BuiltinMetrics.DataSent,
					Tags:   tags,
				},
				Metadata: meta,
				Value:    float64(sentB)},
			{Time: now,
				TimeSeries: metrics.TimeSeries{
					Metric: state.BuiltinMetrics.DataReceived,
					Tags:   tags,
				},
				Metadata: meta,
				Value:    float64(recvB)},
			{Time: now,
				TimeSeries: metrics.TimeSeries{
					Metric: state.BuiltinMetrics.GRPCReqDuration,
					Tags:   tags,
				},
				Metadata: meta,
				Value:    metrics.D(ds)},
			{Time: now,
				TimeSeries: metrics.TimeSeries{
					Metric: c.metrics.Not0Req,
					Tags:   tags,
				},
				Metadata: meta,
				// Metric: c.metrics.Not0Req,
				// Tags:   sampleTags,
				Value: float64(not0)},
		},
	})
	return nil
}
