#!/bin/sh

request() {
    method=$1
    url=$2
    expected_http_status=$3
    parameters=$4

    if [ -z "$parameters" ]; then
        http_status=$(curl -X "$method" -o /dev/null -s -w "%{http_code}\n" \
            --header 'Accept: application/json' "$url")
    else
        http_status=$(curl -X "$method" -o /dev/null -s -w "%{http_code}\n" \
            --header 'Accept: application/json' -d "$parameters" "$url")
    fi

    if [ "$http_status" != "$expected_http_status" ]; then
        echo "$method $url $parameters returned $http_status; expected $expected_http_status"
        exit 1
    fi
}

request POST http://localhost:3000/users 401 ""
request GET http://localhost:3000/associations 200 ""
