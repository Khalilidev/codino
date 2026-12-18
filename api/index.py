import sys
from pathlib import Path

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'codino-ai'))

from app.main import app
