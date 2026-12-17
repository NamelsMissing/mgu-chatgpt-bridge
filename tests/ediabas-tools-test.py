"""EDIABAS tools: SGBD index table and 03_Diagnosefunktionen.csv from synthetic EDIABAS objects,
then the CSV imported by the Pi's ECU catalog (address from the index table, scaling)."""
import csv
import json
import pathlib
import struct
import subprocess
import sys
import tempfile
import unittest

root = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / 'tools'))
import extract_diag_functions  # noqa: E402
import extract_sgbd_index  # noqa: E402


def ediabas(path, tables):
    """Write a minimal EDIABAS object: XOR 0xF7 body, table directory offset at 0x84."""
    body = bytearray(0x100)
    cells, directory = bytearray(), []
    start = 0x100 + 4 + 0x50 * len(tables)
    for name, rows in tables.items():
        directory.append((name, start + len(cells), len(rows[0]), len(rows) - 1))
        for row in rows:
            for cell in row:
                cells += cell.encode('latin1') + b'\0'
    for name, offset, cols, count in [(None, None, None, None)] + directory:
        if name is None:
            body += struct.pack('<i', len(directory))
            continue
        entry = bytearray(0x50)
        entry[:len(name)] = name.encode()
        struct.pack_into('<i', entry, 0x40, offset)
        struct.pack_into('<ii', entry, 0x48, cols, count)
        body += entry
    body += cells
    raw = bytearray(x ^ 0xF7 for x in body)
    raw[:16] = b'@EDIABAS OBJECT\0'
    struct.pack_into('<i', raw, 0x84, 0x100)
    pathlib.Path(path).write_bytes(bytes(raw))


FUNCTIONS = [extract_diag_functions.FUNCTION_COLUMNS,
             ['SPEED', '0x4001', 'STAT_SPEED', 'Geschwindigkeit', 'km/h', '-', 'High', 'unsigned int', '-', '0.5', '1.0', '0.0', '-', '22', '-', '-'],
             ['COUNTER', '0x4002', 'STAT_COUNT', 'Zähler', '-', '-', 'High', 'unsigned int', '-', '-', '-', '-', '-', '22;2E', '-', '-'],
             ['RESET', '0x1024', '-', 'Reset', '-', '-', '-', '-', '-', '-', '-', '-', '-', '31', '-', '-']]


class EdiabasToolsTests(unittest.TestCase):
    def test_sgbd_index_table(self):
        with tempfile.TemporaryDirectory() as folder:
            prg = pathlib.Path(folder) / 'T_GRTB.PRG'
            ediabas(prg, {'ZUORDNUNGSTABELLEUDS': [
                ['ADR_INDEX', 'SGBD', 'GRUPPE', 'BAUREIHE', 'STEUERGERAET', 'VERANTWORTUNG'],
                ['10 0F25F0', 'ZGW_SP18', 'G_ZGW', 'G05', 'Zentrales Gateway', 'Person'],
                ['0D 0F21A0', 'hkfm_g11', 'G_HKFM', 'G11', 'Heckklappe', 'Person'],
                ['?? ??????', '', '', 'N??', '', '']]})
            result = extract_sgbd_index.extract(prg)
            self.assertEqual(result['entries'], {'0D': {'0F21A0': 'HKFM_G11'}, '10': {'0F25F0': 'ZGW_SP18'}})
            self.assertNotIn('Person', json.dumps(result), 'responsibility column is left out')

    def test_diag_csv_and_pi_import(self):
        with tempfile.TemporaryDirectory() as folder:
            folder = pathlib.Path(folder)
            ediabas(folder / 'BCP_SP21.prg', {'SG_FUNKTIONEN': FUNCTIONS})
            ediabas(folder / 'NOFUNC.prg', {'JOBRESULT': [['SB', 'STATUS_TEXT'], ['0x00', 'OKAY']]})
            (folder / 'broken.prg').write_bytes(b'not ediabas')
            out = folder / 'out.csv'
            written = extract_diag_functions.main(str(out), [str(folder)])
            self.assertEqual(written, [('BCP_SP21.prg', 3)])
            rows = list(csv.reader(out.open(encoding='utf-8')))
            self.assertEqual(rows[0], extract_diag_functions.HEADER)
            self.assertEqual([r[-1] for r in rows[1:]], ['Lesen', 'Lesen / Schreiben', 'Routine'])
            script = ("const c=require(process.argv[1]),cat=c.convert(require('fs').readFileSync(process.argv[2],'utf8'));"
                      "const f=id=>c.lookup(cat,0x10,id);"
                      "console.log(JSON.stringify({count:cat.count,ecu:cat.functions[0].ecu,"
                      "speed:c.decode(f(0x4001),[0,100]).value,count2:c.decode(f(0x4002),[1,2]).value,services:f(0x4002).services}));")
            result = json.loads(subprocess.run(['node', '-e', script, str(root / 'pi-source/ecu-catalog.js'), str(out)],
                                               check=True, capture_output=True, text=True).stdout)
            self.assertEqual(result, {'count': 3, 'ecu': 0x10, 'speed': 50, 'count2': 258, 'services': ['22', '2E']},
                             'address from the SGBD index table, scaling applied, "-" leaves the raw value')


if __name__ == '__main__':
    unittest.main()
