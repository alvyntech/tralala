# /// script
# requires-python = ">=3.10"
# dependencies = ["fonttools==4.60.1", "brotli==1.1.0"]
# ///
"""Gera os pesos da Nunito que o app usa, em `assets/fontes/`.

    uv run scripts/gerar-fontes.py

A origem é o arquivo variável do protótipo. O app precisa de um TTF por peso: o
Android não lê WOFF2, e o Expo só aceita fonte variável a partir do SDK 58.

Os quatro arquivos dizem ser da mesma família, `Nunito`, e é o peso que escolhe entre
eles. No iOS esse nome sai de dentro do arquivo; no Android, do `app.json`. Peso novo
entra aqui e lá, e pede um build novo.
"""

from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

RAIZ = Path(__file__).resolve().parent.parent
ORIGEM = RAIZ / "docs/prototype/assets/fontes/nunito.woff2"
DESTINO = RAIZ / "assets/fontes"
PESOS = {400: "Regular", 700: "Bold", 800: "ExtraBold", 900: "Black"}


def nomear(fonte: TTFont, estilo: str, peso: int) -> None:
    nomes = fonte["name"]
    # Regular e Bold cabem na família clássica, de quatro estilos. Os outros dois
    # dizem a família nos campos 16 e 17, que o iOS lê primeiro.
    classico = estilo in ("Regular", "Bold")
    campos = {
        1: "Nunito" if classico else f"Nunito {estilo}",
        2: estilo if classico else "Regular",
        3: f"3.602;NONE;Nunito-{estilo}",
        4: f"Nunito {estilo}",
        6: f"Nunito-{estilo}",
    }
    if not classico:
        campos |= {16: "Nunito", 17: estilo}
    for campo in (16, 17, 25):
        nomes.removeNames(nameID=campo)
    for campo, texto in campos.items():
        nomes.setName(texto, campo, 3, 1, 0x409)

    negrito = estilo == "Bold"
    fonte["OS/2"].usWeightClass = peso
    # Bit 5: negrito. Bit 6: regular. Os outros bits ficam como estão.
    selecao = fonte["OS/2"].fsSelection & ~(1 << 5 | 1 << 6)
    fonte["OS/2"].fsSelection = selecao | (1 << 5 if negrito else 1 << 6)
    fonte["head"].macStyle = 1 if negrito else 0


DESTINO.mkdir(parents=True, exist_ok=True)
for peso, estilo in PESOS.items():
    # Sem a data de hoje: gerar de novo não pode mudar o arquivo.
    fonte = instantiateVariableFont(TTFont(ORIGEM, recalcTimestamp=False), {"wght": peso})
    if "STAT" in fonte:
        del fonte["STAT"]
    nomear(fonte, estilo, peso)
    fonte.flavor = None
    arquivo = DESTINO / f"Nunito-{estilo}.ttf"
    fonte.save(arquivo)
    print(f"{arquivo.relative_to(RAIZ)}  {arquivo.stat().st_size // 1024} KB")
