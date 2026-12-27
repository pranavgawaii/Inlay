"""Compatibility entry point for the original card command."""
import subprocess
from pathlib import Path

if __name__ == "__main__":
    subprocess.run(["node", "scripts/social-cards.mjs"], cwd=Path(__file__).resolve().parents[1], check=True)
