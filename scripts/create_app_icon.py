from pathlib import Path

from PIL import Image, ImageDraw


CANVAS = 1024
BG = "#18243F"
TEAL = "#13B8A6"
TEAL_LIGHT = "#5FE5D5"
INDIGO = "#101B31"


def draw_icon(output: Path) -> None:
    image = Image.new("RGB", (CANVAS, CANVAS), BG)
    draw = ImageDraw.Draw(image)

    # Subtle layered workflow field.
    draw.ellipse((94, 94, 930, 930), fill=INDIGO)
    draw.ellipse((150, 150, 874, 874), outline="#253655", width=8)

    # Continuous V-shaped automation path.
    path = [(265, 285), (490, 714), (762, 285)]
    draw.line(path, fill=TEAL, width=90, joint="curve")
    draw.line([(265, 285), (490, 714)], fill=TEAL_LIGHT, width=20)

    # Workflow nodes.
    for x, y, radius in ((265, 285, 66), (490, 714, 72), (762, 285, 66)):
        draw.ellipse((x - radius, y - radius, x + radius, y + radius), fill=BG, outline=TEAL, width=24)
        draw.ellipse((x - 17, y - 17, x + 17, y + 17), fill=TEAL_LIGHT)

    # Central routing spark.
    draw.polygon([(492, 426), (527, 495), (594, 528), (527, 560), (492, 630), (458, 560), (390, 528), (458, 495)], fill=TEAL_LIGHT)

    image.save(output, format="PNG", optimize=True)


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    icon_path = root / "assets" / "images" / "icon.png"
    draw_icon(icon_path)
    for filename in ("splash-icon.png", "favicon.png", "android-icon-foreground.png"):
        draw_icon(root / "assets" / "images" / filename)
