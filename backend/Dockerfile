FROM golang:1.25.1-alpine3.21 AS builder

WORKDIR /usr/src/app

COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN go build -ldflags="-s -w" -o /usr/local/bin/app .

FROM alpine:3.21

WORKDIR /root/

COPY ./sql/schema.sql /root/schema.sql
COPY ./static/ /root/static/

COPY --from=builder /usr/local/bin/app /usr/local/bin/app

EXPOSE 8080

CMD ["app"]