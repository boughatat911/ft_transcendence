#!/bin/bash
# Real SellerFlow traffic through the WAF: nothing legit may be blocked (no false positives).
# A WAF block is an nginx HTML 403; the app's own answers (JSON 4xx) are not WAF blocks.
# Usage: TEST_EMAIL=... TEST_PASSWORD=... bash waf/tests/app-flows.sh   (app running with make up)

BASE="${WAF_URL:-https://localhost}"
EMAIL="${TEST_EMAIL:?set TEST_EMAIL (an owner account)}"
PASSWORD="${TEST_PASSWORD:?set TEST_PASSWORD}"
UA="Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0"
JAR=$(mktemp)
OUT=$(mktemp)
PASSED=0
FAILED=0
trap 'rm -f "$JAR" "$OUT"' EXIT

# call <name> <method> <path> [json body]: fails only if the WAF blocked the request.
call() {
  local name="$1" method="$2" path="$3" body="$4" code type
  if [ -n "$body" ]; then
    read -r code type < <(curl -sk -o "$OUT" -w '%{http_code} %{content_type}\n' -A "$UA" -b "$JAR" -c "$JAR" \
      -X "$method" "$BASE$path" -H 'Content-Type: application/json' -H "Origin: $BASE" --data "$body")
  else
    read -r code type < <(curl -sk -o "$OUT" -w '%{http_code} %{content_type}\n' -A "$UA" -b "$JAR" -c "$JAR" \
      -X "$method" "$BASE$path" -H "Origin: $BASE")
  fi
  if [ "$code" = "403" ] && [[ "$type" == text/html* ]] || [ "$code" = "429" ] || [ "$code" = "000" ]; then
    FAILED=$((FAILED + 1))
    printf '  FAIL  %-48s %s (blocked by the WAF)\n' "$name" "$code"
  else
    PASSED=$((PASSED + 1))
    printf '  ok    %-48s %s\n' "$name" "$code"
  fi
}

# json <python expression on the last answer, called d>
json() { python3 -c "import json,sys; d=json.load(open('$OUT')); print($1)" 2>/dev/null; }

echo "1. Pages and Next.js assets"
for page in / /signin /signup /forgot-password /dashboard /expenses /accounting /accounting/general \
            /accounting/statements /sales /inventory /purchases /caisse /settings /help /employees /profile; do
  call "page $page" GET "$page"
done
ASSETS=$(curl -sk -A "$UA" "$BASE/signin" | grep -oE '/_next/static/[^"]+\.(js|css)' | sort -u | head -25)
COUNT=0
for asset in $ASSETS; do
  code=$(curl -sk -o /dev/null -w '%{http_code}' -A "$UA" "$BASE$asset")
  [ "$code" = "200" ] && COUNT=$((COUNT + 1))
done
TOTAL=$(echo "$ASSETS" | grep -c .)
if [ "$COUNT" -eq "$TOTAL" ] && [ "$TOTAL" -gt 0 ]; then PASSED=$((PASSED + 1)); echo "  ok    $COUNT/$TOTAL Next.js assets"; \
else FAILED=$((FAILED + 1)); echo "  FAIL  only $COUNT/$TOTAL Next.js assets"; fi
code=$(curl -sk -o /dev/null -w '%{http_code}' -A "$UA" "$BASE/dashboard?_rsc=1x2y3" -H 'RSC: 1' \
  -H 'Next-Router-State-Tree: %5B%22%22%2C%7B%22children%22%3A%5B%22(protected)%22%2C%7B%22children%22%3A%5B%22dashboard%22%2C%7B%7D%5D%7D%5D%7D%2Cnull%2Cnull%2Ctrue%5D' \
  -H 'Next-Url: /dashboard')
[[ "$code" =~ ^(200|307)$ ]] && { PASSED=$((PASSED + 1)); echo "  ok    client-side navigation (RSC request)          $code"; } \
  || { FAILED=$((FAILED + 1)); echo "  FAIL  client-side navigation (RSC request)          $code"; }

echo "2. Login and account"
call "login"                     POST /api/users/auth/login "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}"
call "current user"              GET  /api/users/auth/current-user
call "settings"                  GET  /api/settings
call "team settings"             GET  /api/settings/team
call "organization"              GET  /api/organization

echo "3. Expenses (realistic text)"
call "expense categories"        GET  /api/expenses/categories
call "suppliers"                 GET  /api/expenses/suppliers
call "cost centres"              GET  /api/expenses/cost-centers
call "expenses this month"       GET  "/api/expenses?page=1&month=2026-12&status=unpaid"
call "add category with accents" POST /api/expenses/categories '{"name":"Électricité & eau (atelier)","accountCode":"6125","defaultVatRate":14,"defaultBehavior":"fixed"}'
call "add cost centre"           POST /api/expenses/cost-centers '{"name":"Boutique d'"'"'Agadir"}'
EXPENSE='{"date":"2026-12-10","receiptNumber":"FAC-2026/12-0042","note":"Facture d'"'"'électricité — local commercial, 50% boutique & 50% stock. Paiement par virement (réf: VIR#88213).","isEquipment":false,"categoryId":2,"usefulLifeYears":0,"amountHT":1250.5,"vatRate":14,"vatDeductible":true,"paymentStatus":"unpaid","paymentMethod":"transfer","dueDate":"2026-12-31","costBehavior":"fixed","chargeType":"indirect","allocations":[{"costCenterId":1,"percentage":100}]}'
call "add expense"               POST /api/expenses "$EXPENSE"
EXPENSE_ID=$(json 'd["id"]')
call "edit expense"              PATCH "/api/expenses/$EXPENSE_ID" "$EXPENSE"
call "mark as paid"              PATCH "/api/expenses/$EXPENSE_ID/pay" '{"paidAt":"2026-12-10","paymentMethod":"cash"}'
call "delete expense"            DELETE "/api/expenses/$EXPENSE_ID"

echo "4. Accounting"
call "opening balance"           GET  /api/expenses/accounting/opening-balance
call "save opening balance"      POST /api/expenses/accounting/opening-balance '{"startDate":"2026-01-01","legalForm":"sole_owner","cashAmount":20000,"bankAmount":50000}'
for route in expense-entries trade-entries opening-entries fixed-assets stock-counts stock-entries inventory-value \
             cost-summary financial-summary statement-years "break-even?period=2026-12" "cpc?year=2026" "bilan?year=2026"; do
  call "accounting $route" GET "/api/expenses/accounting/$route"
done

echo "5. Inventory, purchases, caisse, sales"
call "inventories"               GET  /api/inventory
call "products"                  GET  "/api/product?page=1&limit=20&search=th%C3%A9%20vert"
call "add product"               POST /api/product '{"name":"Thé vert à la menthe 250g","description":"Thé de Chine \"Gunpowder\" + menthe nana, sachet de 250 g. Prix promo -10% jusqu'"'"'au 31/12.","purchase_price":18.5,"selling_price":29.9,"vat_rate":20,"stock_quantity":40,"minimum_stock":5}'
PRODUCT_ID=$(json 'd.get("id") or d.get("product",{}).get("id")')
call "product categories"        GET  /api/categories
call "purchases"                 GET  "/api/purchases?page=1&limit=10"
call "purchase stats"            GET  /api/purchases/stats
call "add purchase"              POST /api/purchases "{\"supplier\":\"Société Atlas Distribution S.A.R.L\",\"product\":\"Thé vert à la menthe 250g\",\"productId\":${PRODUCT_ID:-1},\"items\":10,\"total\":185,\"vatRate\":20,\"vatDeductible\":true,\"paymentMethod\":\"transfer\"}"
call "open caisse"               POST /api/caisse/sessions '{"opening_balance":500}'
SESSION_ID=$(json 'd.get("id") or d.get("session",{}).get("id")')
call "active caisse"             GET  /api/caisse/sessions/active
call "sale"                      POST /api/sales "{\"request_id\":\"$(cat /proc/sys/kernel/random/uuid)\",\"caisse_session_id\":${SESSION_ID:-1},\"items\":[{\"product_id\":${PRODUCT_ID:-1},\"quantity\":2}],\"discount\":0,\"payment_method\":\"cash\",\"payment_amount\":59.8,\"customer_name\":\"Fatima-Zahra El Idrissi\"}"
SALE_ID=$(json 'd.get("id") or d.get("sale",{}).get("id")')
call "sales list"                GET  "/api/sales?page=1&pageSize=10&search=Fatima&payment=cash"
call "refund"                    POST "/api/sales/${SALE_ID:-1}/refund" '{"amount":29.9,"reason":"Client pas satisfait : sachet abîmé (retour < 24h)"}'
call "dashboard stats"           GET  /api/dashboard/stats
call "recent activities"         GET  /api/recent-activities

echo "6. Employees, permissions, help"
call "employees"                 GET  /api/employee
call "permissions manager"       GET  /api/permissions/manager
call "save permissions"          PUT  /api/permissions '{"role":"manager","permission":[{"section":"expenses","view":true,"create":false,"edit":false,"delete":false}]}'
call "help ticket (free text)"   POST /api/help/tickets '{"subject":"Problème d'"'"'export","message":"Bonjour, quand je clique sur Export > CSV, le fichier contient \"N/A\" pour 3 produits (id 12, 15 & 18). Pouvez-vous vérifier ? Merci !","priority":"normal"}'
call "help tickets"              GET  /api/help/tickets
call "contact form (landing)"    POST /api/contact '{"name":"Youssef Benali","email":"youssef.benali@example.com","subject":"Question about pricing & plans","message":"Hi! We run 2 shops in Rabat (Agdal) and want to know: does SellerFlow handle VAT at 7%, 10% and 20% on the same invoice? Thanks."}'

echo "7. Logout"
call "logout"                    POST /api/users/auth/logout

echo
echo "Result: $PASSED passed, $FAILED failed"
[ "$FAILED" -eq 0 ]
