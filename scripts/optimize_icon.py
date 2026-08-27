from pathlib import Path
from PIL import Image

source = Path('/home/ubuntu/webdev-static-assets/focus-os-icon.png')
output_dir = Path('/home/ubuntu/focus-os/assets/images')
image = Image.open(source).convert('RGB').resize((512, 512), Image.Resampling.LANCZOS)
for filename in ('icon.png', 'splash-icon.png', 'favicon.png', 'android-icon-foreground.png'):
    image.save(output_dir / filename, format='PNG', optimize=True, compress_level=9)
