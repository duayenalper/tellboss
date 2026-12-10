#!/usr/bin/env python3
"""Render the existing TellBoss Guest T mark in Operator colors (Pillow)."""
from pathlib import Path
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1] / 'apps/operator/ios/App/App/Assets.xcassets'
background = '#1a2332'
accent = '#3dd6c6'

def mark(size, width):
    # Original T silhouette: apps/guest/public/favicon.svg (32 x 30 units).
    img = Image.new('RGB', (size, size), background)
    coords = [(0,0),(32,0),(32,6),(20,6),(20,30),(12,30),(12,6),(0,6)]
    scale = width / 32
    x = (size-width)/2
    y = (size-30*scale)/2
    ImageDraw.Draw(img).polygon([(round(x+a*scale),round(y+b*scale)) for a,b in coords], fill=accent)
    return img

mark(1024, 500).save(root/'AppIcon.appiconset/AppIcon-512@2x.png', optimize=True)
# Keep all visible mark content in the center of the aspect-fill launch image.
for name in ['splash-2732x2732.png','splash-2732x2732-1.png','splash-2732x2732-2.png']:
    mark(2732, 360).save(root/'Splash.imageset'/name, optimize=True)
