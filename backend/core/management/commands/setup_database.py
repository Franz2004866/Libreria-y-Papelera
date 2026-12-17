import os
import re

import pyodbc
from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.core.management.base import BaseCommand, CommandError


def escape_odbc(value):
    return str(value).replace("}", "}}")


def admin_connection_string():
    config = settings.DATABASES["default"]
    driver = config.get("OPTIONS", {}).get("driver", "ODBC Driver 18 for SQL Server")
    host = config.get("HOST") or "localhost"
    port = config.get("PORT")
    server = f"{host},{port}" if port else host
    parts = [
        f"DRIVER={{{escape_odbc(driver)}}}",
        f"SERVER={{{escape_odbc(server)}}}",
        "DATABASE=master",
    ]
    user = config.get("USER")
    password = config.get("PASSWORD")
    if user and password:
        parts.append(f"UID={{{escape_odbc(user)}}}")
        parts.append(f"PWD={{{escape_odbc(password)}}}")
    else:
        parts.append("Trusted_Connection=yes")
    extra = config.get("OPTIONS", {}).get("extra_params", "")
    if extra:
        parts.append(str(extra).rstrip(";"))
    return ";".join(parts) + ";"


class Command(BaseCommand):
    help = "Prepara la base de datos desde cero: la crea si falta, migra, crea roles y carga datos demo"

    def add_arguments(self, parser):
        parser.add_argument("--name", dest="name", default=None, help="Nombre de la base de datos")
        parser.add_argument("--no-seed", action="store_true", help="No cargar datos demo")

    def handle(self, *args, **options):
        database = options["name"] or settings.DATABASES["default"]["NAME"]
        if not re.fullmatch(r"[\w\-]+", database or ""):
            raise CommandError("Nombre de base de datos no válido.")

        self.stdout.write(f"Verificando base de datos [{database}] ...")
        try:
            with pyodbc.connect(admin_connection_string(), autocommit=True) as connection:
                with connection.cursor() as cursor:
                    cursor.execute(
                        f"IF DB_ID(N'{database}') IS NULL CREATE DATABASE [{database}]"
                    )
        except pyodbc.Error as exc:
            raise CommandError(f"No se pudo crear/conectar a la base de datos: {exc}") from exc

        self.stdout.write("Aplicando migraciones ...")
        call_command("migrate", verbosity=0)
        self.stdout.write("Configurando roles y permisos ...")
        call_command("setup_roles", verbosity=0)
        if not options["no_seed"]:
            self.stdout.write("Cargando datos demo ...")
            call_command("seed_demo", verbosity=0)

        email = os.getenv("DJANGO_SUPERUSER_EMAIL")
        password = os.getenv("DJANGO_SUPERUSER_PASSWORD")
        user_model = get_user_model()
        if email and password and not user_model.objects.filter(email=email).exists():
            user_model.objects.create_superuser(email=email, password=password)
            self.stdout.write("Superusuario creado desde variables de entorno.")
        elif email and password:
            self.stdout.write("El superusuario ya existe; se omite.")

        self.stdout.write(self.style.SUCCESS("Base de datos lista para usar."))
