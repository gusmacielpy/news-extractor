#!/usr/bin/env python3
"""
Script para convertir el icono SVG a PNG en diferentes tamaños
Requiere: pip install Pillow cairosvg
"""

import os
import sys

try:
    import cairosvg
    from PIL import Image
    import io
except ImportError:
    print("❌ Error: Dependencias no instaladas.")
    print("\nPor favor instala las dependencias necesarias:")
    print("  pip install Pillow cairosvg")
    print("\nEn Windows, puede que también necesites instalar GTK:")
    print("  https://github.com/tschoonj/GTK-for-Windows-Runtime-Environment-Installer/releases")
    sys.exit(1)

def svg_to_png(svg_path, png_path, size):
    """Convierte SVG a PNG con el tamaño especificado"""
    try:
        # Leer el archivo SVG
        with open(svg_path, 'r', encoding='utf-8') as f:
            svg_data = f.read()
        
        # Convertir SVG a PNG en memoria
        png_data = cairosvg.svg2png(
            bytestring=svg_data.encode('utf-8'),
            output_width=size,
            output_height=size
        )
        
        # Guardar el PNG
        with open(png_path, 'wb') as f:
            f.write(png_data)
        
        print(f"✅ Creado: {png_path} ({size}x{size})")
        return True
    except Exception as e:
        print(f"❌ Error al crear {png_path}: {e}")
        return False

def main():
    # Rutas
    script_dir = os.path.dirname(os.path.abspath(__file__))
    icons_dir = os.path.join(script_dir, 'icons')
    svg_path = os.path.join(icons_dir, 'icon.svg')
    
    # Verificar que existe el SVG
    if not os.path.exists(svg_path):
        print(f"❌ Error: No se encuentra el archivo {svg_path}")
        sys.exit(1)
    
    print("🎨 Generando iconos PNG desde SVG...\n")
    
    # Tamaños requeridos
    sizes = [16, 48, 128]
    success_count = 0
    
    for size in sizes:
        png_path = os.path.join(icons_dir, f'icon{size}.png')
        if svg_to_png(svg_path, png_path, size):
            success_count += 1
    
    print(f"\n✨ Completado: {success_count}/{len(sizes)} iconos creados exitosamente")
    
    if success_count == len(sizes):
        print("\n🎉 ¡Todos los iconos fueron creados con éxito!")
        print("   Ya puedes instalar la extensión en Chrome.")
    else:
        print("\n⚠️  Algunos iconos no se pudieron crear.")
        print("   Puedes usar iconos alternativos o crear los PNG manualmente.")

if __name__ == '__main__':
    main()