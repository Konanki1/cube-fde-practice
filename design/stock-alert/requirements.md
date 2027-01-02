# Seller Stock Alert: Requirements

## Goal

A program that tells an online seller which products to reorder before they run out. It reads a list of products from a CSV file, marks each one, and writes a report with the most urgent products first. All data is made up.

## Input: products.csv

| Column | Meaning | Must be |
|---|---|---|
| `sku` | The product's code | Not empty, and used only once |
| `name` | The product's name | Not empty |
| `on_hand` | Units in stock now | A whole number, 0 or more |
| `daily_units` | Units sold per day | A number, 0 or more; decimals such as `2.5` are allowed |
| `lead_time_days` | Days until a new order arrives | A whole number, 0 or more |

## How a product is marked

- Days of cover = `on_hand` / `daily_units`
- Limit = `lead_time_days` + 7 safety days

| Status | When |
|---|---|
| NO SALES | `daily_units` is 0 |
| REORDER | Days of cover is less than the limit |
| OK | Days of cover is equal to the limit, or more |

Example: 100 on hand, 5 sold a day and 14 days of lead time. Cover is 100 / 5 = 20 days and the limit is 14 + 7 = 21 days. 20 is less than 21, so the product is marked REORDER.

## Rules

| # | If this happens | This must happen |
|---|---|---|
| 1 | The program runs with `products.csv` | Every product is read |
| 2 | A product has stock for fewer days than lead time + 7 | It is marked REORDER |
| 3 | A product has enough stock | It is marked OK |
| 4 | `daily_units` is 0 | It is marked NO SALES; no divide-by-zero crash |
| 5 | A row has a negative or missing value | The row is skipped and listed with the reason |
| 6 | The file is missing or empty | A clear message; no crash |
| 7 | The run finishes | `reorder_report.csv` is written, fewest days of stock first |
| 8 | The program runs twice on the same file | The report is the same both times |

## Details we decided

The brief leaves these open.

- The program reads the `products.csv` in its own folder, or another file if the user names one.
- The report is saved in the same folder as the products file and replaces the previous report.
- NO SALES products have no days of cover, so they come last in the report.
- Products with the same days of cover are sorted by SKU.
- Days of cover is shown with 1 decimal place, rounded down. Otherwise 20.96 would show as 21.0 and look like enough stock.
- Skipped rows are listed on the screen with their line number. They are not in the report.
- Numbers can have up to 9 digits, and up to 6 more after the dot.
- If a SKU appears twice, the first row is kept and the later one is skipped and listed.

## Error and edge cases

| Situation | What must happen |
|---|---|
| A number is text, such as `ten` | The row is skipped and listed with the reason |
| `on_hand` is 0 and the product sells | Cover is 0 days: REORDER |
| `on_hand` and `daily_units` are both 0 | NO SALES |
| A row has too many values, such as a name with a comma and no quotes | The row is skipped and listed |
| A column is missing from the first line | A message names the missing column; no report is written |
| The file has column names but no products | A message says there are no products; no report is written |
| Every row is skipped | The rows are listed, and the report has only its column names |
| The file was saved by Excel as "CSV UTF-8" | It is read normally |
| The file is not readable as text | A clear message; no crash |
| A quote mark in the file is never closed | A clear message; no report is written, because the rest of the file cannot be trusted |
| The user names `reorder_report.csv` as the products file | A message; the file is not changed |
| The report is open in Excel, so it cannot be replaced | A message says to close it and run the program again |

## How I will check each rule

| Rule | Check |
|---|---|
| 1 | Products read + rows skipped = rows in the file |
| 2 | 100 on hand, 5 a day, 14 days: REORDER |
| 3 | 105 on hand, 5 a day, 14 days: cover is exactly 21, so OK |
| 4 | 40 on hand, 0 a day: NO SALES |
| 5 | A row with `-5` and a row with an empty value: both are listed with a reason, and the other products are still in the report |
| 6 | Run with a file name that does not exist, then with an empty file: a clear message each time |
| 7 | Open the report: days of cover goes up from top to bottom |
| 8 | Run twice and compare the two reports: they are identical |

## Not included

Suggested order quantities, changing the 7 safety days, and an HTML report.
