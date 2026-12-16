# Start the application first, then run this script from the project root.
# Requires Docker Desktop.
docker run --rm -t --network host -v "${PWD}:/zap/wrk/:rw" ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t http://host.docker.internal:5173 -r zap-report.html
