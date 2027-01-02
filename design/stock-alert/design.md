# Seller Stock Alert: Design

Based on [requirements.md](requirements.md).

## Language and libraries

Python 3.10 or newer. The program uses only what comes with Python, including the `csv` module. The tests use `pytest`, which is already in the repository's `requirements.txt`.

## Folder structure

```
mb1/stock-alert/
  stock_alert.py         the program: reading, rules and report
  products.csv           made-up products to try it with
  test_stock_alert.py    the tests
  README.md              what it does, how to run it, what I learned
  .gitignore             keeps reorder_report.csv out of Git
  reorder_report.csv     the report; the program creates it
```

## How it will be run

From the `cube-fde-practice` folder:

```
python mb1/stock-alert/stock_alert.py
python mb1/stock-alert/stock_alert.py path/to/other.csv
```

## Made-up products.csv

Each row checks something different.

| sku | name | on_hand | daily_units | lead_time_days | Expected |
|---|---|---|---|---|---|
| MUG-01 | Blue mug | 100 | 5 | 14 | REORDER, 20.0 days |
| PEN-02 | Gel pen | 105 | 5 | 14 | OK, 21.0 days (exactly the limit) |
| BAG-03 | Canvas bag | 300 | 2.5 | 10 | OK, 120.0 days |
| CAP-04 | Red cap | 0 | 3 | 7 | REORDER, 0.0 days |
| TOY-05 | Wooden toy | 40 | 0 | 20 | NO SALES |
| LAMP-06 | Desk lamp | -5 | 2 | 10 | Skipped: negative value |
| BOOK-07 | Notebook | 80 | (empty) | 5 | Skipped: missing value |

## What the user will see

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

The report has the five input columns, then `days_of_cover` and `status`.

## Functions in stock_alert.py

| Function | What it does | Rules |
|---|---|---|
| `check_text(row, column)` | Returns the text, or raises an error if it is missing | 5 |
| `check_number(row, column, whole)` | Returns the number, or raises an error with the reason | 5 |
| `check_row(row)` | Checks all five columns and returns a clean product | 5 |
| `read_products(path)` | Returns two lists: products and skipped rows | 1, 5, 6 |
| `days_of_cover(product)` | Returns the days, or `None` when nothing sells | 2, 3, 4 |
| `get_status(product)` | Returns REORDER, OK or NO SALES | 2, 3, 4 |
| `sort_products(products)` | Fewest days first, NO SALES last, then by SKU | 7, 8 |
| `show_days(product)` | Days of cover as text, rounded down | 7 |
| `write_report(path, products)` | Writes the CSV report | 7, 8 |
| `print_results(products, skipped)` | Shows the results on the screen | 5 |
| `main()` | Runs the steps in order and shows clear errors | all |

## Flow

```
Start -> open the file -- missing, empty or wrong columns? --> message, stop
              |
              v
          read a row <--------------------------+
              |                                 |
         values valid?                          |
         /          \                           |
       yes           no                         |
        |             |                         |
  add to products   add to skipped rows         |
         \          /                           |
          more rows? ---------- yes ------------+
              | no
              v
     find the status of each product:
       daily_units is 0?            -> NO SALES
       cover < lead time + 7?       -> REORDER
       otherwise                    -> OK
              |
              v
     sort, write reorder_report.csv, show the results
```

## Four choices worth explaining

**Checking for 0 sales comes first.** `days_of_cover()` returns `None` before it divides, so a divide-by-zero cannot happen.

**One bad row does not stop the run.** Each row is checked on its own. An error adds that row to the skipped list, and the program goes on to the next one.

**The report has no date or time in it.** With the SKU deciding ties, the same products always give exactly the same file.

**Numbers use `Decimal`, not `float`.** A `float` result can be very slightly off. That matters when a product is exactly on the limit, where a tiny error would change OK to REORDER.

The repository's `stock.py` already has a similar reorder rule. This project has its own version, so the folder works alone and can handle NO SALES. One test checks that both give the same answer.

## Test plan

Build in this order, and run the program after each step.

| Step | Build | Check |
|---|---|---|
| 1 | Read the file and print the products | Rule 1 |
| 2 | Check each row and list the skipped ones | Rule 5, text instead of a number, a repeated SKU |
| 3 | Days of cover and status | Rules 2, 3 and 4, and the same answer as `stock.py` |
| 4 | Sort and write the report | Rules 7 and 8 |
| 5 | File problems | Rule 6, a missing column, a report that cannot be written |

The tests use a temporary folder, so they never change the real `products.csv` or report. At the end, go through every rule in `requirements.md` once by hand.
