
# 去掉私有域名校验

```bash
# 安装go
brew install go
go env | grep GOPATH

```

```bash
go env -w GOSUMDB=off
go env -w GO111MODULE=on
go env -w GOPROXY=https://goproxy.cn,direct
# go env -w GOPROXY=https://mirrors.aliyun.com/goproxy/,direct
# 1. 七牛 CDN 
# go env -w GOPROXY=https://goproxy.cn,direct  
# # 2. 阿里云 
# go env -w GOPROXY=https://mirrors.aliyun.com/goproxy/,direct  
# # 3. 官方 
# go env -w GOPROXY=https://goproxy.io,direct

# 安装更新依赖
go get -u

# go: upgraded google.golang.org/grpc v1.60.1 => v1.63.2
# go: upgraded google.golang.org/protobuf v1.32.0 => v1.33.0
```

#  使用方式
##  1. 使用镜像

```bash
cat test.js|docker run --rm  -ti registry.internal.example/img/common/k6:0511  k6 run -u 10 -d 3s -
```

## 2. 通过 xk6 build 可执行文件

```bash



go install go.k6.io/xk6/cmd/xk6@latest

xk6 build v0.48.0 \
  --with github.com/martin2038/xk6-krpc="`pwd`" \
  --with github.com/grafana/xk6-sql
#  --with github.com/grafana/xk6-output-prometheus-remote@latest
# 本地也可以不用集成prometheus

./k6 run test.js   
```

或者一步到位打包&测试（不生成k6二进制）：
```bash
xk6 run test.js -u 10 -d 3s
```

# 扩展参考

https://github.com/grafana/xk6-loki/blob/main/client.go
https://github.com/pmalhaire/xk6-mqtt/blob/main/test.js
```js
// keep connection made by VU
let vus_connections = {}
```

## 交叉编译
```bash
CGO_ENABLED=0 GOOS=linux GOARCH=amd64 
xk6 build v0.38.1 \
  --with github.com/martin2038/xk6-btrpc="`pwd`" \
  --with github.com/grafana/xk6-output-prometheus-remote@latest
```

## docker编译
```bash
docker run  --rm -it --entrypoint /bin/sh  --mount type=bind,source="$(pwd)",dst=/wk golang:1.18-alpine3.15 
./build-in-docker.sh
```
