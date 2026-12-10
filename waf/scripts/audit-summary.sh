#!/bin/bash
# One line per request the WAF refused: time, code, method, URL, attack rules that matched.
# Usage: bash waf/scripts/audit-summary.sh [how many lines, default 20]

docker exec ft_transcendence-waf-1 cat /var/log/modsecurity/audit/audit.log | python3 -c '
import json, sys

# 949110 = "total score too high" and 980170 = "summary": they are the verdict, not the attack.
VERDICT_RULES = {"949110", "959100", "980170"}

for line in sys.stdin:
    entry = json.loads(line)["transaction"]
    rules = sorted({m["details"]["ruleId"] for m in entry["messages"]} - VERDICT_RULES)
    print(entry["time_stamp"][11:19], entry["response"]["http_code"], entry["request"]["method"],
          entry["request"]["uri"][:50].ljust(50), ",".join(rules) or "-", sep="  ")
' | tail -n "${1:-20}"
