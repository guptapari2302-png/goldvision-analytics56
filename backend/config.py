import os

class Settings:
    PROJECT_NAME: str = "GoldVision API"
    VERSION: str = "1.0.0"
    API_PREFIX: str = "/api"
    
    # Database
    BASE_DIR: str = os.path.dirname(os.path.abspath(__file__))
    DATABASE_URL: str = os.getenv("DATABASE_URL", f"sqlite:///{os.path.join(BASE_DIR, 'goldvision.db')}")
    DATASET_PATH: str = os.path.join(BASE_DIR, "datasets", "gold_historical_data.csv")
    MODELS_DIR: str = os.path.join(BASE_DIR, "saved_models")
    
    # External APIs (Optional - yfinance used as primary zero-key source)
    GOLD_API_KEY: str = os.getenv("GOLD_API_KEY", "")
    METALS_API_KEY: str = os.getenv("METALS_API_KEY", "")
    
    # Live Polling & Cache
    CACHE_EXPIRATION_SECONDS: int = int(os.getenv("CACHE_EXPIRATION_SECONDS", "30"))
    DEFAULT_REFRESH_INTERVAL_SEC: int = 30
    
    # Troy Ounce to Gram ratio
    TROY_OZ_TO_GRAM: float = 31.1034768
    
    # CORS
    CORS_ORIGINS: list = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
        "*"
    ]

settings = Settings()
