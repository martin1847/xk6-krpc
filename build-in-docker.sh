cd /wk
go env -w GOSUMDB=off
go env -w GO111MODULE=on
go env -w GOPROXY=https://goproxy.cn,direct
go install -v go.k6.io/xk6/cmd/xk6@latest
apk add --no-cache git
xk6 build v0.48.0 --with github.com/grafana/xk6-output-prometheus-remote@latest \
    --with github.com/martin2038/xk6-btrpc="`pwd`" \
    --with github.com/grafana/xk6-sql
