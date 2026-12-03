#!/usr/bin/env python3
"""python3 production/engine/tests/run.py"""
import os, sys, unittest
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
r = unittest.TextTestRunner(verbosity=1).run(unittest.defaultTestLoader.loadTestsFromName("engine.tests.test_engine"))
sys.exit(0 if r.wasSuccessful() else 1)
