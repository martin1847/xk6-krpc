#FROM alpine:3.15
FROM registry.internal.example/img/common/aot-ubi8:1160
# EXPOSE 80

COPY ./k6 /usr/local/bin/
CMD ["k6"]
# ENTRYPOINT k6
## docker build . -t registry.internal.example/img/common/k6:050 -f ./Dockerfile
## docker push registry.internal.example/img/common/k6:050
