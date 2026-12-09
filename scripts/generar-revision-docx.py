import json
import os
import zipfile
from xml.sax.saxutils import escape

BASE_PLAN = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "plan"))
JSON_IN = os.path.join(BASE_PLAN, "revision-temas-temp.json")
DOCX_OUT = os.path.join(BASE_PLAN, "REVISION-TEMAS-NUEVOS.docx")

with open(JSON_IN, "r", encoding="utf-8") as f:
    data = json.load(f)

temas = data["temas"]
etapas = data["etapas"]

def w_p(text, bold=False, color="0C2237", size=20, space_after=80, space_before=0):
    b_tag = "<w:b/>" if bold else ""
    return (
        f'<w:p><w:pPr><w:spacing w:before="{space_before}" w:after="{space_after}"/></w:pPr>'
        f'<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>{b_tag}'
        f'<w:color w:val="{color}"/><w:sz w:val="{size}"/></w:rPr>'
        f'<w:t xml:space="preserve">{escape(str(text))}</w:t></w:r></w:p>'
    )

def w_cell(paragraphs_xml, width_dxa, fill=None):
    shd = f'<w:shd w:val="clear" w:color="auto" w:fill="{fill}"/>' if fill else ""
    return (
        f'<w:tc><w:tcPr><w:tcW w:w="{width_dxa}" w:type="dxa"/>{shd}'
        f'<w:tcMar><w:top w:w="90" w:type="dxa"/><w:bottom w:w="90" w:type="dxa"/>'
        f'<w:left w:w="110" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tcMar></w:tcPr>'
        f'{paragraphs_xml}</w:tc>'
    )

def w_row(cells_xml, header=False):
    hdr = "<w:tblHeader/>" if header else ""
    return f'<w:tr><w:trPr>{hdr}<w:cantSplit/></w:trPr>{"".join(cells_xml)}</w:tr>'

def w_table(rows_xml, col_widths):
    grid = "".join(f'<w:gridCol w:w="{w}"/>' for w in col_widths)
    return (
        '<w:tbl><w:tblPr>'
        '<w:tblW w:w="10080" w:type="dxa"/>'
        '<w:tblBorders>'
        '<w:top w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>'
        '<w:bottom w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>'
        '<w:left w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>'
        '<w:right w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>'
        '<w:insideH w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>'
        '<w:insideV w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>'
        '</w:tblBorders>'
        f'</w:tblPr><w:tblGrid>{grid}</w:tblGrid>{"".join(rows_xml)}</w:tbl>'
    )

body = []
body.append(w_p("Escuela Pequeños Exploradores · Revisión de los 100 temas nuevos (1° a 11°)", bold=True, color="26348B", size=30, space_after=100))
body.append(w_p("Revisión pedagógica para la docente. Cada tema incluye su etapa, enunciado de ejemplo, pista, 3 pasos, explicación para el estudiante y guía docente.", color="47586B", size=20, space_after=140))

# Tabla resumen de etapas
etapa_widths = [1800, 1400, 2400, 4480]
etapa_rows = [
    w_row([
        w_cell(w_p("Etapa", bold=True, color="FFFFFF", size=18), etapa_widths[0], fill="26348B"),
        w_cell(w_p("Grados", bold=True, color="FFFFFF", size=18), etapa_widths[1], fill="26348B"),
        w_cell(w_p("Nombre", bold=True, color="FFFFFF", size=18), etapa_widths[2], fill="26348B"),
        w_cell(w_p("Voz de la etapa", bold=True, color="FFFFFF", size=18), etapa_widths[3], fill="26348B"),
    ], header=True)
]
for e in etapas:
    etapa_rows.append(w_row([
        w_cell(w_p(e["id"].capitalize(), bold=True, size=18), etapa_widths[0], fill="F1F8F9"),
        w_cell(w_p(f'{e["grados"][0]}° a {e["grados"][1]}°', size=18), etapa_widths[1]),
        w_cell(w_p(e["nombre"], bold=True, size=18), etapa_widths[2]),
        w_cell(w_p(e["voz"], size=18), etapa_widths[3]),
    ]))
body.append(w_table(etapa_rows, etapa_widths))
body.append(w_p("", space_after=100))

col_widths = [1450, 2900, 3650, 2080]
for g in range(1, 12):
    del_grado = [t for t in temas if t["grado"] == g]
    et_nombre = del_grado[0]["etapaNombre"] if del_grado else ""
    body.append(w_p(f"Grado {g}° — {et_nombre} ({len(del_grado)} temas)", bold=True, color="26348B", size=24, space_before=160, space_after=80))
    rows = [
        w_row([
            w_cell(w_p("Tema y grado", bold=True, color="FFFFFF", size=18), col_widths[0], fill="26348B"),
            w_cell(w_p("Ejemplo y explicación", bold=True, color="FFFFFF", size=18), col_widths[1], fill="26348B"),
            w_cell(w_p("Pista, pasos y guía", bold=True, color="FFFFFF", size=18), col_widths[2], fill="26348B"),
            w_cell(w_p("Va / Cambiar / Obs.", bold=True, color="FFFFFF", size=18), col_widths[3], fill="26348B"),
        ], header=True)
    ]
    for idx, t in enumerate(del_grado):
        bg = "F8FAFC" if idx % 2 else None
        c1 = (
            w_p(f'{t["skill"]} · {t["nombre"]}', bold=True, color="0C2237", size=18, space_after=40)
            + w_p(f'{t["grado"]}° · {t["etapaNombre"]}', color="26348B", size=16, space_after=30)
            + w_p(f'Pensamiento: {t["hilo"]}', color="47586B", size=16, space_after=30)
            + w_p(f'Lección: {t["leccionAnimada"]}', color="0C2237", size=16, space_after=20)
        )
        c2 = (
            w_p(f'Ejemplo ({t["instruccion"]}): {t["ejemplo"]}', bold=True, size=17, space_after=40)
            + w_p(f'Respuesta: {t["respuesta"]}', color="0D7F87", bold=True, size=17, space_after=40)
            + w_p(f'Explicación: {t["explicacion"]}', size=17, space_after=20)
        )
        c3 = (
            w_p(f'Pista: {t["pista"]}', size=17, space_after=35)
            + w_p(f'Pasos: 1) {t["pasos"][0]}  2) {t["pasos"][1]}  3) {t["pasos"][2]}', size=17, space_after=35)
            + w_p(f'Guía docente: {t["ensenar"]}', color="47586B", size=16, space_after=20)
        )
        c4 = (
            w_p("☐ Va", bold=True, size=18, space_after=50)
            + w_p("☐ Cambiar", bold=True, color="E8722C", size=18, space_after=60)
            + w_p("Observación:", size=17, space_after=40)
            + w_p("________________", size=17, space_after=20)
        )
        rows.append(w_row([
            w_cell(c1, col_widths[0], fill=bg),
            w_cell(c2, col_widths[1], fill=bg),
            w_cell(c3, col_widths[2], fill=bg),
            w_cell(c4, col_widths[3], fill=bg),
        ]))
    body.append(w_table(rows, col_widths))

document_xml = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
    '<w:body>'
    + "".join(body)
    + '<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="900" w:right="900" w:bottom="900" w:left="900"/></w:sectPr>'
    '</w:body></w:document>'
)

content_types = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
    '<Default Extension="xml" ContentType="application/xml"/>'
    '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
    '</Types>'
)

rels_xml = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
    '</Relationships>'
)

with zipfile.ZipFile(DOCX_OUT, "w", compression=zipfile.ZIP_DEFLATED) as z:
    z.writestr("[Content_Types].xml", content_types)
    z.writestr("_rels/.rels", rels_xml)
    z.writestr("word/document.xml", document_xml)

if os.path.exists(JSON_IN):
    os.remove(JSON_IN)

print(f"Generado {DOCX_OUT} ({len(temas)} temas).")
