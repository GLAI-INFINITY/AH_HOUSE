#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ANIME HOUSE - Asset Extraction Script
Uses rembg (AI background removal) to extract characters from source image.
"""

import os
import sys
from pathlib import Path
from rembg import remove
from PIL import Image
import numpy as np

# Paths
PROJECT_ROOT = Path(__file__).parent.parent
SOURCE_IMAGE = PROJECT_ROOT / "source-image.jpg"
ASSETS_DIR = PROJECT_ROOT / "assets"
ASSETS_DIR.mkdir(exist_ok=True)

OUTPUT_MAIN_CHARACTER = ASSETS_DIR / "character-main.webp"
OUTPUT_BG_ATMOSPHERE = ASSETS_DIR / "bg-atmosphere.webp"
OUTPUT_CHARACTERS_DIR = ASSETS_DIR / "characters"
OUTPUT_CHARACTERS_DIR.mkdir(exist_ok=True)


def extract_main_character():
    """Extract the main character (guy on brick wall with white flag)."""
    print("[ART] Extracting main character...")

    with open(SOURCE_IMAGE, "rb") as f:
        input_data = f.read()

    # Remove background using rembg
    output_data = remove(input_data, alpha_matting=True, alpha_matting_foreground_threshold=240)

    # Load result
    result = Image.open(io.BytesIO(output_data)).convert("RGBA")

    # The main character is the largest foreground object in the center-right area
    # We'll crop to focus on him
    result = crop_to_main_character(result)

    # Save as WebP
    result.save(OUTPUT_MAIN_CHARACTER, "WEBP", quality=90, lossless=False)
    print(f"[OK] Main character saved to {OUTPUT_MAIN_CHARACTER}")
    return result


def crop_to_main_character(image: Image.Image) -> Image.Image:
    """Crop the transparent image to focus on the main character."""
    # Convert to numpy for analysis
    arr = np.array(image)
    alpha = arr[:, :, 3]

    # Find non-transparent pixels
    coords = np.argwhere(alpha > 10)
    if len(coords) == 0:
        return image

    # Get bounding box of all foreground content
    y_min, x_min = coords.min(axis=0)
    y_max, x_max = coords.max(axis=0)

    # The main character is on the right side of the image (standing on wall)
    # Crop to right portion where he is
    width = image.width
    char_x_min = int(width * 0.35)  # He's in right 65% of image

    # Refine: find the rightmost large contiguous region
    right_alpha = alpha[:, char_x_min:]
    right_coords = np.argwhere(right_alpha > 10)
    if len(right_coords) > 0:
        ry_min, rx_min = right_coords.min(axis=0)
        ry_max, rx_max = right_coords.max(axis=0)
        # Add padding
        pad = 30
        x_min = max(char_x_min + rx_min - pad, 0)
        x_max = min(char_x_min + rx_max + pad, width)
        y_min = max(ry_min - pad, 0)
        y_max = min(ry_max + pad, image.height)

    # Crop
    cropped = image.crop((x_min, y_min, x_max, y_max))
    return cropped


def extract_showcase_characters():
    """Extract individual characters for the showcase section."""
    print("[CHARS] Extracting showcase characters...")

    with open(SOURCE_IMAGE, "rb") as f:
        input_data = f.read()

    # Remove background
    output_data = remove(input_data, alpha_matting=True)

    result = Image.open(io.BytesIO(output_data)).convert("RGBA")
    arr = np.array(result)
    alpha = arr[:, :, 3]

    # Find connected components (individual characters)
    from scipy import ndimage

    # Threshold alpha
    binary = alpha > 50
    labeled, num_features = ndimage.label(binary)

    print(f"   Found {num_features} potential character regions")

    # Filter by size and position to get actual characters
    characters = []
    for i in range(1, num_features + 1):
        coords = np.argwhere(labeled == i)
        if len(coords) < 500:  # Too small, likely noise
            continue

        y_min, x_min = coords.min(axis=0)
        y_max, x_max = coords.max(axis=0)
        w = x_max - x_min
        h = y_max - y_min

        # Filter: reasonable character dimensions
        if w < 100 or h < 150:
            continue
        if w > result.width * 0.4:  # Too wide, likely background element
            continue

        # Crop character with padding
        pad = 20
        cx_min = max(x_min - pad, 0)
        cy_min = max(y_min - pad, 0)
        cx_max = min(x_max + pad, result.width)
        cy_max = min(y_max + pad, result.height)

        char_img = result.crop((cx_min, cy_min, cx_max, cy_max))
        characters.append((char_img, (cx_min, cy_min, cx_max, cy_max)))

    print(f"   Filtered to {len(characters)} character candidates")

    # Save each character
    for idx, (char_img, bbox) in enumerate(characters):
        output_path = OUTPUT_CHARACTERS_DIR / f"char-{idx+1:02d}.webp"
        char_img.save(output_path, "WEBP", quality=90)
        print(f"   [OK] Saved {output_path.name} (bbox: {bbox})")

    return characters


def create_atmosphere_background(main_char_bbox=None):
    """Create atmospheric background by removing main character from source."""
    print("[BG] Creating atmospheric background...")

    # Load original
    original = Image.open(SOURCE_IMAGE).convert("RGBA")

    # If we have main character bbox, inpaint that region
    # For simplicity, we'll use the original but blurred/darkened for atmosphere
    # A more sophisticated approach would use inpainting

    # Create atmosphere version: blur + darken + color grade
    atmosphere = original.copy()

    # Apply subtle blur for depth
    from PIL import ImageFilter
    atmosphere = atmosphere.filter(ImageFilter.GaussianBlur(radius=2))

    # Darken and color grade to match palette
    arr = np.array(atmosphere).astype(np.float32)
    # Darken
    arr *= 0.6
    # Color grade: push toward teal/crimson tones
    arr[:, :, 0] *= 0.9   # Red slightly down
    arr[:, :, 1] *= 1.1   # Green up (teal)
    arr[:, :, 2] *= 1.15  # Blue up (teal)
    arr = np.clip(arr, 0, 255).astype(np.uint8)

    atmosphere = Image.fromarray(arr, "RGBA")
    atmosphere.save(OUTPUT_BG_ATMOSPHERE, "WEBP", quality=85)
    print(f"[OK] Atmosphere background saved to {OUTPUT_BG_ATMOSPHERE}")
    return atmosphere


def generate_textures():
    """Generate procedural texture assets (paper grain, ink splatter)."""
    print("[TEX] Generating texture assets...")

    # Paper grain texture
    grain = create_paper_grain(512, 512)
    grain_path = PROJECT_ROOT / "assets" / "textures" / "paper-grain.png"
    grain.save(grain_path)
    print(f"[OK] Paper grain saved to {grain_path}")

    # Ink splatter texture (for typography distress)
    splatter = create_ink_splatter(512, 512)
    splatter_path = PROJECT_ROOT / "assets" / "textures" / "ink-splatter.png"
    splatter.save(splatter_path)
    print(f"[OK] Ink splatter saved to {splatter_path}")


def create_paper_grain(width, height):
    """Create subtle paper grain noise texture."""
    import random
    img = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    pixels = img.load()

    for y in range(height):
        for x in range(width):
            # Subtle noise
            val = random.randint(-15, 15)
            alpha = max(0, min(255, 30 + val))
            pixels[x, y] = (255, 255, 255, alpha)

    return img


def create_ink_splatter(width, height):
    """Create ink splatter texture for distressed typography."""
    import random
    import math

    img = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    pixels = img.load()

    # Base: very subtle paper texture
    for y in range(height):
        for x in range(width):
            val = random.randint(-10, 10)
            alpha = max(0, min(255, 15 + val))
            pixels[x, y] = (20, 20, 20, alpha)

    # Add splatter blobs
    num_blobs = random.randint(30, 50)
    for _ in range(num_blobs):
        cx = random.randint(0, width - 1)
        cy = random.randint(0, height - 1)
        radius = random.randint(5, 30)
        intensity = random.randint(40, 120)

        for dy in range(-radius, radius + 1):
            for dx in range(-radius, radius + 1):
                x, y = cx + dx, cy + dy
                if 0 <= x < width and 0 <= y < height:
                    dist = math.sqrt(dx * dx + dy * dy)
                    if dist < radius:
                        falloff = 1 - (dist / radius)
                        alpha = int(intensity * falloff * random.uniform(0.5, 1.0))
                        existing = pixels[x, y]
                        new_alpha = min(255, existing[3] + alpha)
                        pixels[x, y] = (10, 10, 10, new_alpha)

    return img


def main():
    print("=" * 60)
    print("ANIME HOUSE - Asset Extraction Pipeline")
    print("=" * 60)

    # Check source image exists
    if not SOURCE_IMAGE.exists():
        print(f"[ERR] Source image not found at {SOURCE_IMAGE}")
        sys.exit(1)

    try:
        # Import check
        import rembg
        import scipy
        print("[OK] Dependencies available")
    except ImportError as e:
        print(f"[ERR] Missing dependency: {e}")
        print("Install with: pip install rembg scipy pillow")
        sys.exit(1)

    # Run extraction pipeline
    extract_main_character()
    extract_showcase_characters()
    create_atmosphere_background()
    generate_textures()

    print("\n" + "=" * 60)
    print("[OK] Asset extraction complete!")
    print("=" * 60)
    print(f"Main character: {OUTPUT_MAIN_CHARACTER}")
    print(f"Atmosphere bg:  {OUTPUT_BG_ATMOSPHERE}")
    print(f"Characters dir: {OUTPUT_CHARACTERS_DIR}")
    print(f"Textures:       {PROJECT_ROOT}/assets/textures/")


if __name__ == "__main__":
    import io
    main()