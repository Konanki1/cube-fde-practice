"""Seller stock alert: shows which products to reorder before they run out.

Run it with: python stock_alert.py [products file]
"""

import csv
import re
import sys
from decimal import ROUND_DOWN, Decimal
from pathlib import Path

PRODUCTS_FILE = Path(__file__).parent / "products.csv"
REPORT_NAME = "reorder_report.csv"
SAFETY_DAYS = 7
COLUMNS = ["sku", "name", "on_hand", "daily_units", "lead_time_days"]


# ---------- Checking one row ----------
# A check raises ValueError with the reason when a value is bad.


def check_text(row, column):
    # A short row has None for its last columns, so "or ''" turns that into empty text.
    text = (row[column] or "").strip()
    if not text:
        raise ValueError(f"{column} is missing")
    return text


def check_number(row, column, whole):
    text = check_text(row, column)
    # Up to 9 digits, then optionally a dot and up to 6 more.
    if not re.fullmatch(r"-?[0-9]{1,9}(\.[0-9]{1,6})?", text):
        raise ValueError(f"{column} is not a valid number: {text}")
    if text.startswith("-"):
        raise ValueError(f"{column} cannot be negative")
    if whole and "." in text:
        raise ValueError(f"{column} must be a whole number: {text}")
    return Decimal(text)


def check_row(row):
    """Return a clean product, or raise ValueError with the reason."""
    if None in row:  # csv puts values that have no column here
        raise ValueError("too many values; a name with a comma needs quotes around it")
    return {
        "sku": check_text(row, "sku"),
        "name": check_text(row, "name"),
        "on_hand": check_number(row, "on_hand", whole=True),
        "daily_units": check_number(row, "daily_units", whole=False),
        "lead_time_days": check_number(row, "lead_time_days", whole=True),
    }


# ---------- Reading the file ----------


def read_products(path):
    """Return (products, skipped rows). Raises ValueError if the whole file is unusable."""
    products = []
    skipped = []
    seen = set()
    # "utf-8-sig" also reads files that Excel saved as "CSV UTF-8".
    with open(path, encoding="utf-8-sig", newline="") as file:
        reader = csv.DictReader(file, strict=True)
        try:
            if not reader.fieldnames:
                raise ValueError(f"The file is empty: {path}")
            reader.fieldnames = [name.strip().lower() for name in reader.fieldnames]
            missing = [column for column in COLUMNS if column not in reader.fieldnames]
            if missing:
                raise ValueError(f"The first line of the file has no column called: {', '.join(missing)}")

            for row in reader:
                try:
                    product = check_row(row)
                    if product["sku"] in seen:
                        raise ValueError("this sku is already in the file")
                except ValueError as reason:
                    # One bad row does not stop the others.
                    skipped.append({"line": reader.line_num, "sku": (row["sku"] or "").strip(), "reason": str(reason)})
                else:
                    seen.add(product["sku"])
                    products.append(product)
        except UnicodeDecodeError:
            raise ValueError(f"The file is not readable text. Save it as CSV UTF-8: {path}") from None
        except csv.Error as error:
            raise ValueError(f"The file is not valid CSV near line {reader.line_num}: {error}") from None
    if not products and not skipped:
        raise ValueError(f"There are no products in the file: {path}")
    return products, skipped


# ---------- The rules ----------


def days_of_cover(product):
    """How many days the stock lasts, or None when nothing sells."""
    if product["daily_units"] == 0:  # checked first, so we never divide by zero
        return None
    return product["on_hand"] / product["daily_units"]


def get_status(product):
    days = days_of_cover(product)
    if days is None:
        return "NO SALES"
    if days < product["lead_time_days"] + SAFETY_DAYS:
        return "REORDER"
    return "OK"


def sort_products(products):
    """Fewest days first, then by SKU. NO SALES products come last."""

    def sort_key(product):
        days = days_of_cover(product)
        # False sorts before True, so products with no days go to the end.
        return (days is None, days or 0, product["sku"])

    return sorted(products, key=sort_key)


# ---------- Results ----------


def show_days(product):
    """Days of cover as text, rounded down so 20.96 never looks like 21.0."""
    days = days_of_cover(product)
    if days is None:
        return ""
    return str(days.quantize(Decimal("0.1"), rounding=ROUND_DOWN))


def write_report(path, products):
    with open(path, "w", encoding="utf-8-sig", newline="") as file:
        writer = csv.writer(file)
        writer.writerow(COLUMNS + ["days_of_cover", "status"])
        for product in products:
            values = [product[column] for column in COLUMNS]
            writer.writerow(values + [show_days(product), get_status(product)])


def print_results(products, skipped):
    total = len(products) + len(skipped)
    print(f"Read {total} rows: {len(products)} products, {len(skipped)} skipped.")
    if products:
        print()
        width = max(len(product["sku"]) for product in products)
        for product in products:
            days = show_days(product)
            days = f"{days:>7} days" if days else " " * 12
            print(f"{get_status(product):<8} {days}  {product['sku']:<{width}}  {product['name']}")
    if skipped:
        print("\nSkipped rows:")
        for row in skipped:
            sku = f" ({row['sku']})" if row["sku"] else ""
            print(f"Line {row['line']}{sku}: {row['reason']}")


def main(arguments):
    # Show "?" instead of crashing if the terminal cannot display a character.
    sys.stdout.reconfigure(errors="replace")
    if len(arguments) > 1:
        print("Use it like this: python stock_alert.py [products file]")
        return
    products_path = Path(arguments[0]) if arguments else PRODUCTS_FILE
    report_path = products_path.parent / REPORT_NAME
    if products_path.name.lower() == REPORT_NAME:
        print(f"Error: {REPORT_NAME} is the report. Choose your products file instead.")
        return

    try:
        products, skipped = read_products(products_path)
    except FileNotFoundError:
        print(f"Error: The file was not found: {products_path}")
        return
    except (ValueError, OSError) as error:
        print(f"Error: {error}")
        return

    products = sort_products(products)
    print_results(products, skipped)
    try:
        write_report(report_path, products)
    except OSError:
        print(f"\nError: The report could not be saved: {report_path}")
        print("If it is open in another program, such as Excel, close it and run this again.")
        return
    print(f"\nReport saved: {report_path}")


if __name__ == "__main__":
    main(sys.argv[1:])
