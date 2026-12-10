"""Local/CI Office-to-PDF baseline; synthetic inputs only, no web service."""
import argparse, hashlib, json, re, shutil, subprocess, tempfile, time
from pathlib import Path
from docx import Document
from openpyxl import Workbook
from openpyxl.styles import Font
from pptx import Presentation
from pptx.util import Inches, Pt


def fixtures(root):
    doc = Document()
    doc.add_heading('DOCMIVO WORD 101', 0)
    doc.add_paragraph('INVOICE 00042')
    table = doc.add_table(rows=2, cols=2)
    for row, values in zip(table.rows, [('ITEM', 'AMOUNT'), ('PENCIL', '1250.75 EGP')]):
        for cell, value in zip(row.cells, values): cell.text = value
    doc.add_page_break(); doc.add_paragraph('DOCMIVO WORD 202')
    doc.save(root / 'word.docx')
    wb = Workbook(); ws = wb.active; ws.title = 'Invoice'
    for row in [('DOCMIVO EXCEL 303', 'TOTAL'), ('00042', 1250.75), ('PENCIL', 2)]: ws.append(row)
    ws['A1'].font = Font(bold=True); ws['A2'].number_format = '@'; ws['B2'].number_format = '0.00'
    ws.column_dimensions['A'].width = 30; ws.column_dimensions['B'].width = 18
    ws.print_area = 'A1:B3'; ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 1
    wb.save(root / 'excel.xlsx')
    prs = Presentation()
    for label in ['DOCMIVO SLIDE 404', 'DOCMIVO SLIDE 505']:
        slide = prs.slides.add_slide(prs.slide_layouts[6]); shape = slide.shapes.add_textbox(Inches(1), Inches(1), Inches(8), Inches(1))
        para = shape.text_frame.paragraphs[0]; para.text = label; para.font.size = Pt(32)
    prs.save(root / 'slides.pptx')
    return [('word.docx', [['DOCMIVO WORD 101', 'INVOICE 00042', 'PENCIL', '1250.75 EGP'], ['DOCMIVO WORD 202']]), ('excel.xlsx', [['DOCMIVO EXCEL 303', '00042', '1250.75', 'PENCIL']]), ('slides.pptx', [['DOCMIVO SLIDE 404'], ['DOCMIVO SLIDE 505']])]


def run(args, **kwargs):
    return subprocess.run(args, check=True, capture_output=True, text=True, timeout=90, **kwargs).stdout


def sha(path): return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    parser = argparse.ArgumentParser(); parser.add_argument('--report', type=Path, required=True); args = parser.parse_args()
    lo = shutil.which('libreoffice') or shutil.which('soffice')
    if not lo or not shutil.which('pdftotext') or not shutil.which('pdfinfo'): raise SystemExit('Install LibreOffice and poppler-utils first.')
    results = []
    with tempfile.TemporaryDirectory(prefix='docmivo-office-') as temp:
        root = Path(temp); out = root / 'out'; out.mkdir()
        cases = fixtures(root)
        for name, expected in cases:
            start = time.monotonic(); source = root / name; target = out / (source.stem + '.pdf')
            row = {'id': name, 'expectedPages': len(expected), 'inputSha256': sha(source), 'status': 'error'}
            try:
                run([lo, '-env:UserInstallation=' + (root / (source.stem + '-profile')).as_uri(), '--headless', '--convert-to', 'pdf', '--outdir', str(out), str(source)])
                if not target.is_file() or not target.read_bytes().startswith(b'%PDF-'): raise ValueError('Missing PDF output')
                info = run(['pdfinfo', str(target)]); count = int(re.search(r'^Pages:\s+(\d+)', info, re.M).group(1))
                extracted = run(['pdftotext', '-layout', str(target), '-']); pages = extracted.split('\f')
                normalized = [' '.join(p.split()) for p in pages[:count]]
                missing = [{'page': i + 1, 'marker': marker} for i, markers in enumerate(expected) for marker in markers if i >= len(normalized) or marker not in normalized[i]]
                row.update({'observedPages': count, 'missingMarkers': missing, 'outputSha256': sha(target), 'outputBytes': target.stat().st_size, 'status': 'pass' if count == len(expected) and not missing else 'mismatch'})
            except Exception as exc: row['error'] = str(exc)
            row['elapsedMs'] = round((time.monotonic() - start) * 1000); results.append(row)
    args.report.parent.mkdir(parents=True, exist_ok=True)
    report = {'schema': 1, 'engine': run([lo, '--version']).strip(), 'scope': 'synthetic Office to PDF; page count and selectable text markers, not visual layout fidelity', 'results': results}
    args.report.write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8'); print(json.dumps(report, indent=2))
    return 0 if all(r['status'] == 'pass' for r in results) else 1


if __name__ == '__main__': raise SystemExit(main())
