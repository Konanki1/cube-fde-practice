"""Tests for stock_alert.py. They use a temporary folder, so they never change your files."""

import csv
from decimal import Decimal

import pytest

import stock
import stock_alert

HEADER = "sku,name,on_hand,daily_units,lead_time_days\n"


@pytest.fixture
def run(tmp_path, capsys):
    """Save the text as products.csv, run the program, and return what it printed."""

    def run_program(text, encoding="utf-8"):
        path = tmp_path / "products.csv"
        path.write_text(text, encoding=encoding)
        stock_alert.main([str(path)])
        return capsys.readouterr().out

    return run_program


@pytest.fixture
def report(tmp_path):
    """Return the rows of the report."""

    def read_report():
        with open(tmp_path / "reorder_report.csv", encoding="utf-8-sig", newline="") as file:
            return list(csv.DictReader(file))

    return read_report


def product(on_hand, daily_units, lead_time_days, sku="A"):
    return {
        "sku": sku,
        "name": "Thing",
        "on_hand": Decimal(on_hand),
        "daily_units": Decimal(daily_units),
        "lead_time_days": Decimal(lead_time_days),
    }


def test_rule_1_every_product_is_read(run, report):
    output = run(HEADER + "A,Mug,100,5,14\nB,Pen,300,2.5,10\nC,Cap,40,0,7\n")
    assert "Read 3 rows: 3 products, 0 skipped." in output
    assert {row["sku"] for row in report()} == {"A", "B", "C"}


@pytest.mark.parametrize(
    "on_hand, daily_units, lead_time_days, status",
    [
        ("100", "5", "14", "REORDER"),  # the brief's example: 20 days, limit 21
        ("104", "5", "14", "REORDER"),  # 20.8 days
        ("105", "5", "14", "OK"),  # exactly 21 days
        ("21", "0.6", "28", "OK"),  # exactly 35 days, with a decimal
        ("0", "3", "0", "REORDER"),
        ("40", "0", "20", "NO SALES"),
        ("0", "0", "20", "NO SALES"),
        ("40", "0.00", "20", "NO SALES"),
    ],
)
def test_rules_2_3_and_4_status(on_hand, daily_units, lead_time_days, status):
    assert stock_alert.get_status(product(on_hand, daily_units, lead_time_days)) == status


def test_same_answer_as_the_repository_stock_rule():
    for on_hand in range(0, 200, 5):
        for lead_time in (0, 7, 14):
            expected = "REORDER" if stock.needs_reorder(on_hand, 5, lead_time) else "OK"
            assert stock_alert.get_status(product(on_hand, 5, lead_time)) == expected


@pytest.mark.parametrize(
    "bad_row, reason",
    [
        ("B,Pen,-5,2,10", "on_hand cannot be negative"),
        ("B,Pen,5,-2,10", "daily_units cannot be negative"),
        ("B,Pen,5,2,-1", "lead_time_days cannot be negative"),
        ("B,Pen,,2,10", "on_hand is missing"),
        ("B,Pen,5,  ,10", "daily_units is missing"),
        ("B,Pen,5,2", "lead_time_days is missing"),
        ("B,,5,2,10", "name is missing"),
        (",Pen,5,2,10", "sku is missing"),
        ("B,Pen,ten,2,10", "on_hand is not a valid number: ten"),
        ("B,Pen,5,nan,10", "daily_units is not a valid number: nan"),
        ("B,Pen,9999999999,2,10", "on_hand is not a valid number"),
        ("B,Pen,5.5,2,10", "on_hand must be a whole number: 5.5"),
        ("B,Pen, red,5,2,10", "too many values"),
        ("A,Mug again,5,2,10", "already in the file"),
    ],
)
def test_rule_5_a_bad_row_is_skipped_and_the_others_stay(run, report, bad_row, reason):
    output = run(HEADER + "A,Mug,100,5,14\n" + bad_row + "\nC,Cap,40,1,7\n")
    assert "Read 3 rows: 2 products, 1 skipped." in output
    assert "Line 3" in output and reason in output
    assert [(row["sku"], row["name"]) for row in report()] == [("A", "Mug"), ("C", "Cap")]


def test_rule_6_missing_file(tmp_path, capsys):
    stock_alert.main([str(tmp_path / "none.csv")])
    assert "was not found" in capsys.readouterr().out
    assert list(tmp_path.iterdir()) == []


@pytest.mark.parametrize(
    "text, message",
    [
        ("", "The file is empty"),
        ("\n\n", "The file is empty"),
        (HEADER, "There are no products"),
        ("sku,name,on_hand\nA,Mug,5\n", "no column called: daily_units, lead_time_days"),
        (HEADER + 'A,"Mug,100,5,14\nB,Pen,5,2,10\n', "not valid CSV"),  # a quote that is never closed
    ],
)
def test_rule_6_unusable_files_get_a_message_and_no_report(run, tmp_path, text, message):
    output = run(text)
    assert "Error:" in output and message in output
    assert not (tmp_path / "reorder_report.csv").exists()


def test_a_file_that_is_not_text(tmp_path, capsys):
    path = tmp_path / "products.csv"
    path.write_bytes(b"\xff\xfe\x00\x81")
    stock_alert.main([str(path)])
    assert "not readable text" in capsys.readouterr().out


def test_a_folder_instead_of_a_file(tmp_path, capsys):
    stock_alert.main([str(tmp_path)])
    assert "Error:" in capsys.readouterr().out


def test_rule_7_report_has_fewest_days_first(run, report):
    run(HEADER + "N,Toy,40,0,20\nD,Bag,300,2.5,10\nC,Mug,100,5,14\nB,Pen,100,5,1\nA,Cap,0,3,7\n")
    assert [(row["sku"], row["days_of_cover"], row["status"]) for row in report()] == [
        ("A", "0.0", "REORDER"),
        ("B", "20.0", "OK"),  # same days as C, so the SKU decides
        ("C", "20.0", "REORDER"),
        ("D", "120.0", "OK"),
        ("N", "", "NO SALES"),
    ]


def test_rule_8_two_runs_give_the_same_report(run, tmp_path):
    text = HEADER + "C,Mug,100,5,14\nB,Pen,100,5,14\nA,Cap,7,3,7\n"
    run(text)
    first = (tmp_path / "reorder_report.csv").read_bytes()
    run(text)
    assert (tmp_path / "reorder_report.csv").read_bytes() == first


def test_days_are_rounded_down():
    assert stock_alert.show_days(product("2096", "100", "14")) == "20.9"


def test_excel_utf8_file_quotes_and_accents(run, report):
    run(HEADER + 'A,"Café mug, blue",100,5,14\n', encoding="utf-8-sig")
    assert report()[0]["name"] == "Café mug, blue"


def test_when_every_row_is_skipped_the_report_has_only_columns(run, report):
    assert "0 products, 1 skipped" in run(HEADER + "A,Mug,-1,5,14\n")
    assert report() == []


def test_a_report_that_cannot_be_written(run, monkeypatch):
    def locked(path, products):
        raise PermissionError

    monkeypatch.setattr(stock_alert, "write_report", locked)
    output = run(HEADER + "A,Mug,100,5,14\n")
    assert "close it and run this again" in output and "Report saved" not in output


def test_the_report_is_not_accepted_as_the_products_file(tmp_path, capsys):
    path = tmp_path / "reorder_report.csv"
    path.write_text(HEADER + "A,Mug,100,5,14\n")
    stock_alert.main([str(path)])
    assert "is the report" in capsys.readouterr().out
    assert path.read_text() == HEADER + "A,Mug,100,5,14\n"
