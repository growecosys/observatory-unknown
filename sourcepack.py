from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root = Path(__file__).resolve().parent
with ZipFile(root / 'dist/server/software.zip', 'w', ZIP_DEFLATED) as archive:
    for name in ('src', 'tests', 'drizzle', 'specification', '.openai', 'build.mjs', 'local-db.mjs', 'local.mjs', 'sourcepack.py', 'package.json', 'README.md', 'VERIFICATION.md', '.gitignore'):
        path = root / name
        for file in (sorted(path.rglob('*')) if path.is_dir() else [path]):
            if file.is_file():
                archive.write(file, file.relative_to(root))
