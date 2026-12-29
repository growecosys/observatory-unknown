"""OBS-0001: geometric state capacity vs. area-weighted Shannon entropy.
Run: python -m pip install 'shapely>=1.8' ; python experiment.py
The disk is a regular polygon with 2048 sides; no physical dynamics is modeled.
"""
import csv, math, random
from pathlib import Path
from itertools import combinations
from shapely.geometry import Polygon, LineString
from shapely.ops import split

OUT = Path(__file__).resolve().parent / 'results.csv'
N_DISK = 2048
DISK = Polygon([(math.cos(2*math.pi*i/N_DISK), math.sin(2*math.pi*i/N_DISK)) for i in range(N_DISK)])

def points(n, mode, seed):
    rng = random.Random(seed)
    if mode == 'spread':
        angles = [2*math.pi*(i+rng.uniform(-0.30,0.30))/n for i in range(n)]
    elif mode == 'clustered':
        angles = [0.7*(i+rng.uniform(-0.30,0.30))/n for i in range(n)]
    else: raise ValueError(mode)
    return [(math.cos(a),math.sin(a)) for a in angles]

def evaluate(n, mode, seed):
    regions = [DISK]
    for a,b in combinations(points(n,mode,seed),2):
        dx,dy=b[0]-a[0],b[1]-a[1]
        cut=LineString([(a[0]-4*dx,a[1]-4*dy),(b[0]+4*dx,b[1]+4*dy)])
        next_regions=[]
        for r in regions:
            next_regions.extend(g for g in split(r,cut).geoms if g.area>0)
        regions=next_regions
    expected=1+math.comb(n,2)+math.comb(n,4)
    total=sum(r.area for r in regions)
    p=[r.area/total for r in regions]
    h=-sum(x*math.log2(x) for x in p)
    hmax=math.log2(expected)
    assert abs(total-DISK.area)<1e-9, (n,mode,seed,total)
    assert len(regions)==expected, (n,mode,seed,len(regions),expected)
    assert h<=hmax+1e-10
    return dict(n=n,configuration=mode,seed=seed,regions=len(regions),h_max_bits=hmax,h_area_bits=h,entropy_deficit_bits=hmax-h)

def main():
    rows=[evaluate(n,mode,seed) for n in range(2,11) for mode in ('spread','clustered') for seed in (11,29,47)]
    with OUT.open('w',newline='') as f:
        w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
    for n in (6,10):
        for mode in ('spread','clustered'):
            sample=[r for r in rows if r['n']==n and r['configuration']==mode]
            print(n,mode,sample[0]['regions'],f"Hmax={sample[0]['h_max_bits']:.4f}",f"mean Harea={sum(r['h_area_bits'] for r in sample)/len(sample):.4f}")
    print(f'{len(rows)} cases passed checks; {OUT.name}')
if __name__=='__main__': main()
