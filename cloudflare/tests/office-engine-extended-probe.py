"""Synthetic Office -> PDF bilingual/print/render benchmark. No uploads or network."""
import argparse, json, re, shutil, tempfile, time, unicodedata, runpy
from pathlib import Path
from docx import Document
from docx.shared import Inches as DocInches, Pt as DocPt
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.enum.text import WD_ALIGN_PARAGRAPH
from openpyxl import Workbook
from openpyxl.styles import Font
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from PIL import Image, ImageDraw
base = runpy.run_path(str(Path(__file__).with_name('office-engine-probe.py')))
baseline, run, sha = base['fixtures'], base['run'], base['sha']
FONT='DejaVu Sans'
AR='فاتورة'

def add_rtl(paragraph,text):
    paragraph.alignment=WD_ALIGN_PARAGRAPH.RIGHT
    pPr=paragraph._p.get_or_add_pPr(); pPr.append(OxmlElement('w:bidi'))
    r=paragraph.add_run(text);r.font.name=FONT;r.font.size=DocPt(20)
    rp=r._r.get_or_add_rPr(); fonts=rp.rFonts; fonts.set(qn('w:cs'),FONT)
    rp.append(OxmlElement('w:rtl'))

def extended(root):
    cases=[]
    im=Image.new('RGB',(320,160),'#345678'); d=ImageDraw.Draw(im); d.rectangle((0,0,159,159),fill='#cb493d'); im.save(root/'color.png')
    doc=Document(); add_rtl(doc.add_paragraph(),AR); doc.add_paragraph('INV 00042')
    table=doc.add_table(rows=3,cols=3); table.style='Table Grid'
    for row,values in zip(table.rows,[('Item','Qty','Price'),('Pencil','','2.50'),('Folder','00342','8.00')]):
        for cell,v in zip(row.cells,values): cell.text=v
    doc.add_picture(str(root/'color.png'),width=DocInches(2)); doc.save(root/'word-rtl-image.docx')
    cases.append(dict(name='word-rtl-image.docx',markers=[[AR,'INV 00042','Pencil','2.50','00342','8.00']],color=True))
    wb=Workbook(); ws=wb.active;ws.title='Invoice';ws.sheet_view.rightToLeft=True
    for row in [(AR,'TOTAL'),('00042',1250.75),('COMPUTED','=B2*2'),('OUTSIDE PRINT','EXCLUDED MARKER')]: ws.append(row)
    for row in ws:
        for cell in row: cell.font=Font(name=FONT,size=12)
    ws['A2'].number_format='@';ws['B2'].number_format='0.00';ws['B3'].number_format='0.00';ws.column_dimensions['A'].width=26;ws.column_dimensions['B'].width=18;ws.print_area='A1:B3';ws.sheet_properties.pageSetUpPr.fitToPage=True;ws.page_setup.fitToWidth=1;ws.page_setup.fitToHeight=1;wb.save(root/'excel-rtl-formula.xlsx')
    cases.append(dict(name='excel-rtl-formula.xlsx',markers=[[AR,'00042','1250.75','2501.50','COMPUTED']],forbidden=['EXCLUDED MARKER','OUTSIDE PRINT']))
    prs=Presentation();prs.slide_width=Inches(13.333);prs.slide_height=Inches(7.5)
    slide=prs.slides.add_slide(prs.slide_layouts[6]);sh=slide.shapes.add_textbox(Inches(1),Inches(.5),Inches(11),Inches(1));p=sh.text_frame.paragraphs[0];p.text=AR;p.alignment=PP_ALIGN.RIGHT;p.font.name=FONT;p.font.size=Pt(32);p._p.get_or_add_pPr().set('rtl','1');slide.shapes.add_picture(str(root/'color.png'),Inches(3),Inches(2),width=Inches(4))
    slide=prs.slides.add_slide(prs.slide_layouts[6]);sh=slide.shapes.add_textbox(Inches(1),Inches(1),Inches(10),Inches(1));p=sh.text_frame.paragraphs[0];p.text='SLIDE END 505';p.font.size=Pt(32)
    prs.save(root/'slides-rtl-image.pptx');cases.append(dict(name='slides-rtl-image.pptx',markers=[[AR],['SLIDE END 505']],color=True,ratio=16/9))
    return cases

def norm(text):
    # Normalize presentation forms and invisible directional formatting only;
    # never reverse strings or silently accept reversed Arabic text.
    return ' '.join(''.join(c for c in unicodedata.normalize('NFKC',text) if unicodedata.category(c)!='Cf').split())

def check_colors(target,root):
    stem=root/'render';run(['pdftoppm','-f','1','-l','1','-r','72','-png','-singlefile',str(target),str(stem)])
    with Image.open(stem.with_suffix('.png')) as im:
        pixels=im.convert('RGB').getdata(); colors=[(203,73,61),(52,86,120)]; counts=[0,0]
        for px in pixels:
            for i,c in enumerate(colors):
                if max(abs(a-b) for a,b in zip(px,c))<=12: counts[i]+=1
    return {'colorPixelCounts':counts,'passed':min(counts)>=100}

def main():
    p=argparse.ArgumentParser();p.add_argument('--report',type=Path,required=True);args=p.parse_args();lo=shutil.which('libreoffice') or shutil.which('soffice')
    if not lo or not all(shutil.which(t) for t in ('pdftotext','pdfinfo','pdftoppm')): raise SystemExit('Install LibreOffice and Poppler.')
    if FONT.lower() not in run(['fc-match','-f','%{family}',FONT]).lower():raise SystemExit('Install DejaVu Sans font.')
    results=[]
    with tempfile.TemporaryDirectory(prefix='docmivo-extended-') as t:
        root=Path(t);out=root/'out';out.mkdir();cases=[dict(name=n,markers=m) for n,m in baseline(root)]+extended(root)
        for c in cases:
            start=time.monotonic();source=root/c['name'];target=out/(source.stem+'.pdf');row={'id':c['name'],'expectedPages':len(c['markers']),'inputSha256':sha(source),'status':'error'}
            try:
                run([lo,'-env:UserInstallation='+(root/(source.stem+'-profile')).as_uri(),'--headless','--convert-to','pdf','--outdir',str(out),str(source)])
                if not target.is_file() or not target.read_bytes().startswith(b'%PDF-'):raise ValueError('Missing PDF output')
                info=run(['pdfinfo',str(target)]);count=int(re.search(r'^Pages:\s+(\d+)',info,re.M).group(1));text=run(['pdftotext','-layout',str(target),'-']);pages=[norm(s) for s in text.split('\f')[:count]]
                missing=[{'page':i+1,'marker':m} for i,markers in enumerate(c['markers']) for m in markers if i>=len(pages) or norm(m) not in pages[i]]
                forbidden=[m for m in c.get('forbidden',[]) if any(norm(m) in s for s in pages)]
                row.update(observedPages=count,missingMarkers=missing,forbiddenMarkers=forbidden,observedText=pages,outputSha256=sha(target),outputBytes=target.stat().st_size)
                passed=count==len(c['markers']) and not missing and not forbidden
                if c.get('color'):
                    row['imageCheck']=check_colors(target,root);passed=passed and row['imageCheck']['passed']
                if 'ratio' in c:
                    width,height=map(float,re.search(r'^Page size:\s+([\d.]+) x ([\d.]+)',info,re.M).groups());row['pageAspectRatio']=width/height;passed=passed and abs(width/height-c['ratio'])<.02
                row['status']='pass' if passed else 'mismatch'
            except Exception as e:row['error']=str(e)
            row['elapsedMs']=round((time.monotonic()-start)*1000);results.append(row)
    report={'schema':2,'engine':run([lo,'--version']).strip(),'scope':'synthetic Office-to-PDF; page count, markers, formula recalculation, print area, sampled raster colors and slide aspect ratio; not full layout fidelity','results':results}
    args.report.parent.mkdir(parents=True,exist_ok=True);args.report.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8');print(json.dumps(report,ensure_ascii=False,indent=2));return 0 if all(r['status']=='pass' for r in results) else 1
if __name__=='__main__':raise SystemExit(main())
