"""Build the sample notebook from its original ink with ReportLab, Pillow and pypdf."""

from pathlib import Path

from pypdf import PdfReader
from reportlab import rl_config
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen.canvas import Canvas

ROOT = Path(__file__).resolve().parent.parent
NAMES = [
    "Leaf venation", "Inside a leaf", "Open stoma", "Closed stoma",
    "Chloroplasts", "Electron transport", "Calvin cycle",
]


def export_notebook(output):
    # Embed compressed binary streams without the extra ASCII85 layer.
    rl_config.useA85 = 0
    canvas = Canvas(str(output), pageCompression=1, invariant=1)
    canvas.setTitle("Photosynthesis | Lilypad practice notebook")
    canvas.setAuthor("Lilypad")
    for index, name in enumerate(NAMES, 1):
        paper = ImageReader(str(ROOT / f"src/components/photosynthesis/page-{index}.webp"))
        w, h = paper.getSize()
        width, height = (794, 1123) if h > w else (1123, 794)
        assert abs(w / h - width / height) < 0.002
        canvas.setPageSize((width, height))
        canvas.bookmarkPage(str(index))
        canvas.addOutlineEntry(name, str(index))

        # Match DottedPaper in InkDemo.tsx, including its top-left grid origin.
        canvas.setFillGray(0.76)
        for x in range(28, width, 28):
            for y in range(28, height, 28):
                canvas.circle(x, height - y, 1.3, fill=1, stroke=0)
        canvas.drawImage(paper, 0, 0, width, height, mask="auto")
        canvas.showPage()
    canvas.save()

    document = PdfReader(output)
    assert len(document.pages) == len(NAMES)
    assert [entry.title for entry in document.outline] == NAMES


if __name__ == "__main__":
    export_notebook(ROOT / "public/Photosynthesis.pdf")
