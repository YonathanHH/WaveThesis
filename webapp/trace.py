"""Trace coloured curves in the two embedded figures. Run from webapp with Pillow."""
from PIL import Image
from statistics import median
import csv,json
from pathlib import Path
cases=[]
for row in csv.DictReader(open("public/cases.csv")):
    i=int(row["case"])
    # Pixel coordinates of 1e-1 and 1e7 seconds, and 0 and 50 bar
    f,left,right,zero,top=(4,142,542,401,71) if i%2 else (5,120,528,388,45)
    img=Image.open(f"public/4.4.{f}.png").convert("RGB")
    channel=[2,0,1][(i-1)//2]
    points=[]
    for x in range(round(left-(right-left)/8),right+1):
        ys=[]
        for y in range(top-15,zero+2):
            rgb=img.getpixel((x,y))
            if rgb[channel]-max(rgb[:channel]+rgb[channel+1:])>60 and not (x<left+45 and y<top+65):
                ys.append(y)
        if ys:
            points.append([round((x-left)*8/(right-left)-1,3),round((zero-median(ys))*50/(zero-top),2)])
    print(i,len(points),points[0],points[-1],max(b[0]-a[0] for a,b in zip(points,points[1:])))
    cases.append(dict(id=i,waves=int(row["waves"]),amp=float(row["amplitude_m"]),blocks=int(row["blocks"]),points=points))
Path("app/cases.json").write_text(json.dumps(cases,separators=(',',':')))
