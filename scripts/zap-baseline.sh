#!/usr/bin/env bash
# Start the application first, then run from the project root.
docker run --rm -t -v "$(pwd):/zap/wrk/:rw" ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t http://host.docker.internal:5173 -r zap-report.html
