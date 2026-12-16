"""Dessine l'icône « assiette-jauge » de Meal&Me (TECH.md, D11) et écrit les PNG dans assets/images.

Usage : python scripts/generer-icones.py
Aucune dépendance : rendu point par point avec suréchantillonnage, puis écriture PNG avec zlib.
"""
import math
import struct
import zlib
from pathlib import Path

CREME = (0xF3, 0xEF, 0xE6)
VERT = (0x2F, 0x5D, 0x3A)
PISTE = (0xE2, 0xDC, 0xCF)
BLANC = (0xFF, 0xFF, 0xFF)
BORD = (0xEC, 0xE6, 0xD8)
FEUILLE = (0x8B, 0xC3, 0x4A)
ORANGE = (0xF2, 0xA6, 0x5A)
TERRACOTTA = (0xD9, 0x70, 0x4A)

R_JAUGE, EP_JAUGE = 0.275, 0.042  # rayon moyen et épaisseur de la jauge
PROGRESSION = 300  # degrés remplis, sur 360


def dans_cercle(x, y, cx, cy, r):
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r


def angle_depuis_le_haut(x, y):
    """Angle en degrés, 0 en haut, croissant dans le sens des aiguilles d'une montre."""
    return math.degrees(math.atan2(x - 0.5, 0.5 - y)) % 360


def dans_feuille(x, y):
    """Feuille en amande, inclinée à 45° vers le haut à droite."""
    cx, cy, a = 0.535, 0.43, math.radians(-45)
    u = (x - cx) * math.cos(a) + (y - cy) * math.sin(a)  # le long de la feuille
    v = -(x - cx) * math.sin(a) + (y - cy) * math.cos(a)  # en travers
    longueur, largeur = 0.06, 0.028  # demi-longueur, demi-largeur
    return abs(u) <= longueur and abs(v) <= largeur * (1 - (u / longueur) ** 2)


def dans_bout_de_jauge(x, y):
    for deg in (0, PROGRESSION):
        a = math.radians(deg)
        if dans_cercle(x, y, 0.5 + R_JAUGE * math.sin(a), 0.5 - R_JAUGE * math.cos(a), EP_JAUGE / 2):
            return True
    return False


def scene(x, y):
    """Couleur du dessin au point (x, y) du carré unité, ou None si transparent."""
    if dans_feuille(x, y):
        return FEUILLE
    if dans_cercle(x, y, 0.47, 0.535, 0.05):
        return ORANGE
    if dans_cercle(x, y, 0.565, 0.555, 0.035):
        return TERRACOTTA
    r = math.hypot(x - 0.5, y - 0.5)
    if r <= 0.142 and r >= 0.134:
        return BORD
    if r <= 0.2:
        return BLANC
    if dans_bout_de_jauge(x, y):  # bouts arrondis
        return VERT
    if abs(r - R_JAUGE) <= EP_JAUGE / 2:
        return VERT if angle_depuis_le_haut(x, y) <= PROGRESSION else PISTE
    return None


def silhouette(x, y):
    """Version monochrome (icônes thématiques Android 13+) : jauge remplie, assiette et feuille."""
    r = math.hypot(x - 0.5, y - 0.5)
    if dans_feuille(x, y):
        return None  # la feuille est découpée dans l'assiette
    if r <= 0.2:
        return BLANC
    if dans_bout_de_jauge(x, y) or (abs(r - R_JAUGE) <= EP_JAUGE / 2 and angle_depuis_le_haut(x, y) <= PROGRESSION):
        return BLANC
    return None


def rendre(taille, dessin, echelle=1.0, fond=None, ech=2):
    """Pixels RGBA ; `echelle` agrandit le dessin autour du centre, `ech` = suréchantillonnage par axe."""
    lignes = []
    n = ech * ech
    for py in range(taille):
        ligne = bytearray()
        for px in range(taille):
            r = g = b = a = 0
            for sy in range(ech):
                for sx in range(ech):
                    x = ((px + (sx + 0.5) / ech) / taille - 0.5) / echelle + 0.5
                    y = ((py + (sy + 0.5) / ech) / taille - 0.5) / echelle + 0.5
                    c = dessin(x, y) or fond
                    if c:
                        r += c[0]; g += c[1]; b += c[2]; a += 1
            if a:
                ligne += bytes((round(r / a), round(g / a), round(b / a), round(255 * a / n)))
            else:
                ligne += b"\0\0\0\0"
        lignes.append(bytes(ligne))
    return lignes


def ecrire_png(chemin, lignes):
    taille = len(lignes)
    brut = b"".join(b"\0" + l for l in lignes)

    def bloc(type_, donnees):
        return struct.pack(">I", len(donnees)) + type_ + donnees + struct.pack(">I", zlib.crc32(type_ + donnees) & 0xFFFFFFFF)

    png = b"\x89PNG\r\n\x1a\n" + bloc(b"IHDR", struct.pack(">IIBBBBB", taille, taille, 8, 6, 0, 0, 0))
    png += bloc(b"IDAT", zlib.compress(brut, 9)) + bloc(b"IEND", b"")
    Path(chemin).write_bytes(png)
    print(f"{chemin} ({taille} px)")


if __name__ == "__main__":
    dossier = Path(__file__).resolve().parent.parent / "assets" / "images"
    # Icône adaptative : le dessin tient dans la zone sûre centrale (66 % du carré).
    ecrire_png(dossier / "android-icon-foreground.png", rendre(512, scene))
    ecrire_png(dossier / "android-icon-monochrome.png", rendre(432, silhouette))
    # Icône classique (et base du favicon) : fond crème plein, dessin agrandi.
    ecrire_png(dossier / "icon.png", rendre(1024, scene, echelle=1.45, fond=CREME, ech=1))
    ecrire_png(dossier / "favicon.png", rendre(48, scene, echelle=1.45, fond=CREME, ech=6))
    ecrire_png(dossier / "splash-icon.png", rendre(400, scene, echelle=1.7))
