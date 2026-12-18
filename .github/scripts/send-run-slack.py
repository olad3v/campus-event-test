import json
import os
import urllib.error
import urllib.request


required = (
    "SLACK_WEBHOOK_URL",
    "JOB_STATUS",
    "REPOSITORY_NAME",
    "RUN_ID",
    "RUN_ATTEMPT",
    "SERVER_URL",
)
missing = [name for name in required if not os.environ.get(name)]
if missing:
    raise RuntimeError(f"Missing Slack notification configuration: {', '.join(missing)}")

status = "SUCCESS" if os.environ["JOB_STATUS"].lower() == "success" else "FAILURE"
run_url = (
    f"{os.environ['SERVER_URL']}/{os.environ['REPOSITORY_NAME']}"
    f"/actions/runs/{os.environ['RUN_ID']}"
)
message = (
    f"Event page monitor complete, {status}\n"
    f"Run details, report, and failure video: {run_url}\n"
    f"Attempt: {os.environ['RUN_ATTEMPT']}"
)

request = urllib.request.Request(
    os.environ["SLACK_WEBHOOK_URL"],
    data=json.dumps({"text": message}).encode("utf-8"),
    headers={"Content-Type": "application/json"},
    method="POST",
)

try:
    with urllib.request.urlopen(request, timeout=30) as response:
        body = response.read().decode("utf-8", errors="replace")
        if response.status != 200 or body.strip() != "ok":
            raise RuntimeError(f"Slack webhook returned HTTP {response.status}: {body}")
        print(f"Health-check {status} result posted to Slack.")
except urllib.error.HTTPError as error:
    response_body = error.read().decode("utf-8", errors="replace")
    raise RuntimeError(f"Slack webhook returned HTTP {error.code}: {response_body}") from error
except urllib.error.URLError as error:
    raise RuntimeError(f"Could not connect to Slack webhook: {error.reason}") from error
