"""The site and web docs use the same full-size brand image."""

from pathlib import Path

from PIL import Image

from tiny_footprint_labs.hero import write_hero


def test_hero_outputs(tmp_path: Path) -> None:
    site, docs = write_hero(tmp_path)
    assert site == tmp_path / "media/fractisi-hero.jpg"
    assert docs == tmp_path / "docs/web/media/fractisi-hero.jpg"
    assert site.read_bytes() == docs.read_bytes()
    with Image.open(site) as image:
        assert image.format == "JPEG"
        assert image.size == (1600, 900)
        assert image.getpixel((1120, 430)) != image.getpixel((0, 0))
