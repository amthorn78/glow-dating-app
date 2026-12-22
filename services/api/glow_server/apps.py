from django.apps import AppConfig


class ServerConfig(AppConfig):  # type: ignore[misc]
    name = "glow_server"
    default_auto_field = "django.db.models.BigAutoField"
    verbose_name = "Glow composed server (SV5 A2; development and test only)"
