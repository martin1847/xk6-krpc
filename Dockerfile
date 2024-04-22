#FROM alpine:3.15
FROM registry.internal.example/img/common/ubi:7.9-740
# EXPOSE 80

COPY ./k6 /usr/local/bin/
CMD ["k6"]
# ENTRYPOINT k6
## docker build . -t registry.internal.example/img/common/k6:0803 -f ./Dockerfile
## docker push registry.internal.example/img/common/k6:0803
