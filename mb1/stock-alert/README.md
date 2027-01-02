# Seller Stock Alert

Reads a list of products from a CSV file and shows which ones to reorder before they run out. It also writes a report, with the most urgent products first. All data is made up.

## Run it

You need Python 3.10 or newer, and nothing else. From the `cube-fde-practice` folder:

```
python mb1/stock-alert/stock_alert.py
```

This reads the `products.csv` in this folder. To use another file, add its path:

```
python mb1/stock-alert/stock_alert.py path/to/other.csv
```

The report, `reorder_report.csv`, is saved next to the products file and replaces the previous one.

## The products file

| Column | What it is |
|---|---|
| `sku` | The product's code; each one can be used once |
| `name` | The product's name |
| `on_hand` | Units in stock, a whole number |
| `daily_units` | Units sold per day; decimals are allowed |
| `lead_time_days` | Days until a new order arrives, a whole number |

## What the statuses mean

Days of cover = `on_hand` / `daily_units`.

| Status | When |
|---|---|
| REORDER | Days of cover is less than the lead time + 7 |
| OK | There is enough stock |
| NO SALES | `daily_units` is 0 |

Rows with a bad or missing value are skipped and listed with the reason.

## Example

With the `products.csv` in this folder:

```
Read 7 rows: 5 products, 2 skipped.

REORDER      0.0 days  CAP-04  Red cap
REORDER     20.0 days  MUG-01  Blue mug
OK          21.0 days  PEN-02  Gel pen
OK         120.0 days  BAG-03  Canvas bag
NO SALES               TOY-05  Wooden toy

Skipped rows:
Line 7 (LAMP-06): on_hand cannot be negative
Line 8 (BOOK-07): daily_units is missing

Report saved: .../mb1/stock-alert/reorder_report.csv
```

## Test it

From the `cube-fde-practice` folder:

```
python -m pip install -r requirements.txt
python -m pytest mb1/stock-alert
```

## Files

| File | What it is |
|---|---|
| `stock_alert.py` | The program: reading, rules and report |
| `products.csv` | Made-up products to try it with |
| `test_stock_alert.py` | The tests |

The plan is in `design/stock-alert/`.

## What I learned

- **Reading files:** `csv.DictReader` gives each row as a dictionary, so values are found by column name.
- **Bad data:** checking each row on its own means one bad row is skipped and the rest still work.
- **Calculations:** checking for 0 sales before dividing avoids a divide-by-zero crash.
- **Same result every time:** sorting by days and then by SKU, with no date in the report, makes two runs give identical files.
