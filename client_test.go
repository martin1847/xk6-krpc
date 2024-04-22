package krpc

import (
	"context"
	"crypto/tls"
	"log"
	"testing"
	"time"

	"google.golang.org/grpc"
	"google.golang.org/grpc/credentials"
	"google.golang.org/grpc/credentials/insecure"
)

const (
	defaultName = "world"
)

// var (
// 	addr = flag.String("addr", "example.demoapi.com", "localhost:50051 the address to connect to")
// 	name = flag.String("name", defaultName, "Name to greet")
// )

func TestInvokeNoTls(t *testing.T) {
	t.Parallel()

	// connTls, errTls := grpc.Dial("idemo.wangyuedaojia.com:443",
	// 	grpc.WithTransportCredentials(credentials.NewTLS(&tls.Config{InsecureSkipVerify: true})))
	conn, err := grpc.Dial("127.0.0.1:50051",
		grpc.WithTransportCredentials(insecure.NewCredentials()))
	if err != nil {
		log.Fatalf("did not connect: %v", err)
	}
	defer conn.Close()
	c := NewGrpcClient(conn)

	// Contact the server and print out its response.
	ctx, cancel := context.WithTimeout(context.Background(), time.Minute)
	defer cancel()
	r, err := c.Call("/test-server/Demo/hello", ctx, &InputProto{Utf8: "{\"name\":\"k6go\",\"age\":60}"})
	if err != nil {
		log.Fatalf("could not greet: %v", err)
	}
	log.Printf("Greeting: %s", r.GetUtf8())
}

func TestInvoke(t *testing.T) {
	t.Parallel()

	conn, err := grpc.Dial("idemo.wangyuedaojia.com:443",
		grpc.WithTransportCredentials(credentials.NewTLS(&tls.Config{InsecureSkipVerify: true})))
	// conn, err := grpc.Dial("127.0.0.1:50051",
	// 	grpc.WithTransportCredentials(insecure.NewCredentials()))
	if err != nil {
		log.Fatalf("did not connect: %v", err)
	}
	defer conn.Close()
	c := NewGrpcClient(conn)

	// Contact the server and print out its response.
	ctx, cancel := context.WithTimeout(context.Background(), time.Minute)
	defer cancel()
	r, err := c.Call("/demo-java-server/Demo/hello", ctx, &InputProto{Utf8: "{\"name\":\"k6go\",\"age\":60}"})
	if err != nil {
		log.Fatalf("could not greet: %v", err)
	}
	log.Printf("Greeting: %s", r.GetUtf8())
}
