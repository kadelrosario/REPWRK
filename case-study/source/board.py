"""Makes the picture of all screens for LinkedIn (4:5, 3240 by 4050).
Run from the repository's main folder: python case-study/source/board.py"""
import pathlib, subprocess, sys, tempfile
from PIL import Image

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent / 'REPWRK-Screens.png'
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
SCREENS = '''loading login signup1 signuperr signup2 homeempty homecal homebmi homeweight
homeweight0 weektoday week22 weekpast calendar homenotes notes article notices
caltoday calgoal calmeals cal22 calswipe calconfirm foodpick foodlist foodsearch
foodadded foodoptions foodyesterday create1 create2 create3 created weight0 weight1
weightlbs weighthist weightchart bmi0 bmi1 bmihist bmichart account accountedit'''.split()
assert len(SCREENS) == len(set(SCREENS)) == 45

html = f'''<!doctype html><meta charset="utf-8"><title>REPWRK screens</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;600&display=block">
<style>
* {{ box-sizing: border-box; margin: 0; }}
body {{ width: 1080px; height: 1350px; padding: 26px 28px 0; background: #24523c; color: #fff; font: 400 17px/1.3 Inter, sans-serif; overflow: hidden; }}
header {{ display: flex; align-items: center; height: 78px; margin-bottom: 18px; }}
header img {{ height: 58px; margin-left: -4px; }}
header p {{ margin-left: 22px; font-size: 20px; color: #e3ebe6; }}
header div {{ margin-left: auto; text-align: right; line-height: 1.15; color: #e3ebe6; }}
header b {{ display: block; font: 400 46px/1.1 Anton; color: #fff; }}
main {{ display: grid; grid-template-columns: repeat(9, 1fr); gap: 11px 13px; }}
main img {{ display: block; width: 100%; aspect-ratio: 440 / 956; border-radius: 11px; box-shadow: 0 4px 10px #0005; }}
footer {{ margin-top: 14px; text-align: center; font-size: 17px; color: #e3ebe6; }}
</style>
<header><img src="../../assets/logo.png"><p>Mobile fitness tracker</p><div><b>{len(SCREENS)}</b>screens and states</div></header>
<main>{''.join(f'<img src="images/{s}.jpg">' for s in SCREENS)}</main>
<footer>kadelrosario.github.io/REPWRK</footer>'''
page = HERE / 'board.html'
page.write_text(html, encoding='utf-8')
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
    subprocess.run([EDGE, '--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars', f'--user-data-dir={profile}', '--force-device-scale-factor=3',
                    '--window-size=1080,1500', '--virtual-time-budget=15000', f'--screenshot={OUT}', page.as_uri()], capture_output=True, timeout=100)
page.unlink()
Image.open(OUT).convert('RGB').crop((0, 0, 3240, 4050)).save(OUT, optimize=True)
print(Image.open(OUT).size, round(OUT.stat().st_size / 1e6, 1), 'MB')
