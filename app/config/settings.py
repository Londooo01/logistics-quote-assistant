from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    app_name: str = "Logistics Quote Assistant"
    app_version: str = "0.1.0"
    rate_provider: str = "mock"


settings = Settings()

