#!/usr/bin/env python3
"""Build 03_Diagnosefunktionen.csv for the BMW AI ECU catalog from locally owned SGBD files.

Each BMW UDS SGBD (*.prg) carries the table SG_FUNKTIONEN: one row per data identifier with
name, info, unit, data type, scaling and the UDS services (22 read, 2E write, 2F actuator,
31 routine). This writes those rows, prefixed with the file name and followed by a category
derived from the services, in the column layout the Pi imports (Fehler -> ECU catalog).

Usage: python3 -I tools/extract_diag_functions.py OUT.csv FILE_OR_FOLDER [...]
Group files (*.grp) and SGBDs without SG_FUNKTIONEN are skipped.
"""
import csv
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from extract_sgbd_index import tables  # noqa: E402  (EDIABAS object reader)

FUNCTION_COLUMNS = ['ARG', 'ID', 'RESULTNAME', 'INFO', 'EINHEIT', 'LABEL', 'L/H', 'DATENTYP', 'NAME',
                    'MUL', 'DIV', 'ADD', 'SG_ADR', 'SERVICE', 'ARG_TABELLE', 'RES_TABELLE']
HEADER = ['Datei'] + FUNCTION_COLUMNS + ['Funktionskategorie']
CATEGORY = {'22': 'Lesen', '2E': 'Schreiben', '2F': 'Stellglied', '31': 'Routine'}


def category(services):
    names = [CATEGORY.get(s.strip().upper()) for s in services.split(';') if s.strip()]
    return ' / '.join(dict.fromkeys(n for n in names if n)) or '-'


def rows(path):
    table = tables(path).get('SG_FUNKTIONEN')
    if not table:
        return None
    head = [c.upper() for c in table[0]]
    if any(c not in head for c in FUNCTION_COLUMNS):
        raise ValueError(path.name + ': SG_FUNKTIONEN has unexpected columns')
    index = [head.index(c) for c in FUNCTION_COLUMNS]
    out = []
    for row in table[1:]:
        values = [row[i].strip() for i in index]
        out.append([path.name] + values + [category(values[FUNCTION_COLUMNS.index('SERVICE')])])
    return out


def files(arguments):
    for argument in arguments:
        p = pathlib.Path(argument)
        yield from sorted(f for f in p.iterdir() if f.suffix.lower() == '.prg') if p.is_dir() else [p]


def main(output, arguments):
    written, skipped = [], []
    with open(output, 'w', encoding='utf-8', newline='') as f:
        writer = csv.writer(f, lineterminator='\n')
        writer.writerow(HEADER)
        for path in files(arguments):
            try:
                found = rows(path)
            except Exception as error:  # not an EDIABAS object, or damaged
                skipped.append(path.name + ' (' + str(error) + ')')
                continue
            if found is None:
                skipped.append(path.name + ' (no SG_FUNKTIONEN)')
                continue
            writer.writerows(found)
            written.append((path.name, len(found)))
    for name, count in written:
        print(name + ': ' + str(count) + ' functions')
    for name in skipped:
        print('skipped ' + name)
    if not written:
        raise SystemExit('No SGBD with SG_FUNKTIONEN found')
    return written


if __name__ == '__main__':
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    main(sys.argv[1], sys.argv[2:])
