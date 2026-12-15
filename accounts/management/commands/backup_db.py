import re
from datetime import datetime
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import connection


class Command(BaseCommand):
    help = "Genera un respaldo diario de la base de datos SQL Server"

    def add_arguments(self, parser):
        parser.add_argument("--dir", dest="dir", default=None, help="Directorio destino del archivo .bak")

    def handle(self, *args, **options):
        database = settings.DATABASES["default"]["NAME"]
        if not re.fullmatch(r"[\w\-]+", database or ""):
            raise CommandError("Nombre de base de datos no válido para respaldo.")

        backup_dir = Path(options["dir"] or settings.BACKUP_DIR)
        backup_dir.mkdir(parents=True, exist_ok=True)
        target = backup_dir / f"VelvetPaper_{datetime.now().strftime('%Y%m%d_%H%M%S')}.bak"
        target_sql = str(target).replace("'", "''")

        try:
            with connection.cursor() as cursor:
                cursor.execute(
                    f"BACKUP DATABASE [{database}] TO DISK = N'{target_sql}' WITH INIT, COMPRESSION"
                )
        except Exception as exc:
            raise CommandError(
                f"No se pudo generar el respaldo en {target}. "
                f"Verifica que la cuenta de servicio de SQL Server tenga permisos de escritura "
                f"y que la base de datos no esté en uso exclusivo. Detalle: {exc}"
            ) from exc

        self.stdout.write(self.style.SUCCESS(f"Respaldo creado: {target}"))
