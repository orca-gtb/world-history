#!/usr/bin/env python3
"""Entry CLI engine dokumenter: python3 production/tools/engine_cli.py <perintah>. Lihat production/engine/cli.py."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from engine.cli import main
main()
