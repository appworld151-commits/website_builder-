from pydantic_settings import BaseSettings, SettingsConfigDict

DEPLOYED_FRONTEND_ORIGINS = (
    "https://appworld151-commits.github.io",
    "https://web-production-fd0595f2.up.railway.app",
)


class Settings(BaseSettings):
    app_name: str = "App World Sorix API"
    environment: str = "development"
    cors_origins: str = (
        "http://localhost:3000,"
        "https://appworld151-commits.github.io,"
        "https://web-production-fd0595f2.up.railway.app,"
        "https://websitebuilder-production-f80a9ce9.up.railway.app"
    )
    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.5-flash"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore", case_sensitive=False)

    @property
    def allowed_origins(self) -> list[str]:
        configured = [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]
        return list(dict.fromkeys([*configured, *DEPLOYED_FRONTEND_ORIGINS]))

settings = Settings()
