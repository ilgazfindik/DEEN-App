"""Puts lab.js into the first <head> of the page, and only there: the loader below it holds the same tag inside its strings."""
import sys
s = open(sys.argv[1], encoding='utf8').read()
open(sys.argv[1], 'w', encoding='utf8').write(s.replace('<head>', '<head><script src="lab.js"></script>', 1))
