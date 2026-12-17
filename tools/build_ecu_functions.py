#!/usr/bin/env python3
"""Build pi-source/ecu-functions.json.xz, the built-in ECU function catalog, from a
03_Diagnosefunktionen.csv made by tools/extract_diag_functions.py over a whole EDIABAS Ecu folder.

Only SGBDs whose variant the Pi can identify (pi-source/sgbd-index.json, UDS 22 F150) are kept;
each function keeps the fields the ECU catalog uses.

Usage: python3 -I tools/build_ecu_functions.py alle_funktionen.csv pi-source/ecu-functions.json.xz
"""
import csv
import json
import lzma
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
HEADER = ['Datei', 'ARG', 'ID', 'RESULTNAME', 'INFO', 'EINHEIT', 'LABEL', 'L/H', 'DATENTYP', 'NAME', 'MUL', 'DIV',
          'ADD', 'SG_ADR', 'SERVICE', 'ARG_TABELLE', 'RES_TABELLE', 'Funktionskategorie']


def dash(value):
    value = value.strip()
    return None if value in ('', '-') else value


def number(value):
    value = dash(value)
    try:
        return float(value) if value is not None else None
    except ValueError:
        return None


def build(source):
    identifiable = {v for indexes in json.loads((ROOT / 'pi-source/sgbd-index.json').read_text())['entries'].values()
                    for v in indexes.values()}
    with open(source, encoding='utf-8', newline='') as f:
        reader = csv.reader(f)
        if next(reader) != HEADER:
            raise ValueError('Unexpected columns: expected 03_Diagnosefunktionen.csv')
        variants, skipped = {}, set()
        for r in reader:
            if len(r) < len(HEADER) or not re.fullmatch(r'0x[0-9A-Fa-f]{1,4}', r[2]):
                continue
            variant = re.sub(r'\.(prg|grp)$', '', r[0], flags=re.I).upper()
            if variant not in identifiable:
                skipped.add(variant)
                continue
            services = sorted({s.strip().upper() for s in re.split(r'[;,]', r[14]) if s.strip() not in ('', '-')})
            variants.setdefault(variant, []).append([
                r[1], int(r[2], 16), dash(r[3]), dash(r[4]), dash(r[5]), 'low' if r[7].strip().lower() == 'low' else 'high',
                dash(r[8]), number(r[10]), number(r[11]), number(r[12]), services, dash(r[16]), dash(r[17])])
    catalog = {'schema': 1, 'source': 'SG_FUNKTIONEN of the EDIABAS SGBDs',
               'fields': ['name', 'id', 'result', 'info', 'unit', 'order', 'type', 'mul', 'div', 'add', 'services', 'resTable', 'category'],
               'variants': dict(sorted(variants.items()))}
    return catalog, sorted(skipped)


if __name__ == '__main__':
    catalog, skipped = build(sys.argv[1])
    raw = json.dumps(catalog, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
    pathlib.Path(sys.argv[2]).write_bytes(lzma.compress(raw, preset=9 | lzma.PRESET_EXTREME))
    count = sum(len(v) for v in catalog['variants'].values())
    print(count, 'functions for', len(catalog['variants']), 'variants;', len(raw), 'bytes JSON;',
          len(skipped), 'SGBDs without identification skipped')
