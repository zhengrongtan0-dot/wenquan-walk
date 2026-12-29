"""Align the second ArcMap digitization with the user's Pro campus model.
Raw projected coordinates are retained separately, without translating any original feature."""
from pathlib import Path
import numpy as np
import json, csv
read=lambda f:json.loads(Path(f).read_text(encoding='utf-8-sig'))
d=Path('地图资料/建模输入/ArcMap')
sources={p.stem:read(p)['features'] for p in d.glob('*.json')}
base=read('src/layout.json')['P']
tr=read('地图资料/坐标转换.json')
A=np.asarray([tr['axisRight'],tr['axisGate']])
def local(a):
    return (np.asarray(a)-tr['origin'])@np.linalg.inv(A)-[0,19]
def coords(f):
    g=f['geometry']
    return {'Polygon':lambda v:v[0][:-1],'Point':lambda v:[v],'LineString':lambda v:v}[g['type']](g['coordinates'])
def center(arr):
    return (np.max(arr,0)+np.min(arr,0))*.5
pts={k:[local(coords(f)) for f in fs] for k,fs in sources.items()}
ids={'教学楼':{0:20,2:21,5:19,6:39,7:38,8:37,9:4,10:5,11:9,13:8},
     '昆仑讲堂':{0:6},'食堂':{0:13,2:42},'宿舍楼':{0:55,1:56,3:51,6:52,7:47,9:45,12:49,13:50,14:53,15:48,17:46,19:12,20:11,21:10},
     '家属院':{i:n for i,n in enumerate([63,67,62,60,61,64,59,58,65,68,77,70,66,76,74,73,69,71,72,75])}}
# Some classes have been duplicated in the new coursework layer. Each distinct footprint contributes at most once.
keys=[(k,j,i) for k,li in ids.items() for j,i in li.items()]
C=np.array([center(pts[k][j]) for k,j,i in keys])
D=np.array([center(base[str(i)]) for k,j,i in keys])
U=np.column_stack([C,np.ones(len(C))])
def solve(mask):return np.linalg.lstsq(U[mask],D[mask],rcond=None)[0]
mask=np.ones(len(C),bool)
def rms(arr):return float(np.sqrt((arr**2).sum(1).mean()))
for _ in range(3):
    P=solve(mask)
    mask=np.linalg.norm(U@P-D,axis=1)<9
P=solve(mask)
loo=np.array([U[i]@solve(mask&(np.arange(len(C))!=i))-D[i] for i in np.where(mask)[0]])
print(len(C),sum(mask),rms(C-D),rms((U@P-D)[mask]),rms(loo),P)
print('excluded:',[k for i,k in enumerate(keys) if not mask[i]])
ts=lambda a:a@P[:2]+P[2]
out={k:[np.round(ts(a),3).tolist() for a in ar] for k,ar in pts.items()}
o=Path('地图资料')
def save(f,v):f.write_text(json.dumps(v,ensure_ascii=False,indent=2),encoding='utf-8')
overlap=lambda a,b:len(a)==len(b) and np.max(np.min(np.linalg.norm(a[:,None,:]-b[None,:,:],axis=2),axis=1))<.03
dups=[]
for key in ['宿舍楼','食堂']:
 for j,p in enumerate(pts[key]):
    for k in ['家属院']+(['宿舍楼'] if key=='食堂' else []):
       for i,q in enumerate(pts[k]):
          if overlap(p,q):dups.append([key,j,k,i])
stats=dict(reference='ArcMap 课程作业。三通道底图由配准后的卫星截图生成。',layers={k:len(a) for k,a in out.items()},matching='以外接矩形中心近似对应，重复图层不叠加，剔除偏差超过 9 个场景单位的对应。只调整参考几何，原投影值原样保留。',transformation='先按主项目的坐标转换反算模型 x,z，再将 [x,z,1] 右乘 matrix 得到拟合位置。',matrix=P.tolist(),pairs=len(keys),used=int(sum(mask)),raw_RMS=rms(C-D),fitted_RMS=rms((U@P-D)[mask]),LOOCV=rms(loo),units='场景米，非测量精度',repeated=dups)
print(stats['layers'],sum(stats['layers'].values()),'repeated pairs',len(dups))
save(o/'第二套矢量配准.json',stats)
with (o/'第二套矢量对应点.csv').open('w',newline='',encoding='utf-8-sig') as f:
 w=csv.writer(f);w.writerow(['图层','FID','xjnu 编号','原 x','原 z','目标 x','目标 z','拟合 x','拟合 z','平面残差','纳入拟合'])
 for i,k in enumerate(keys):
    w.writerow([*k,*np.round([*C[i],*D[i],*(U[i]@P),np.linalg.norm(U[i]@P-D[i])],3),int(mask[i])])
Path('.work/second-aligned.json').write_text(json.dumps(out,ensure_ascii=False),encoding='utf8')
for k,keys1 in [('图书馆',[0]),('大学生活动中心',[0]),('室外运动场',range(4)),('宿舍楼',[2,4,5,8,10,11,22,23]),('家属院',[20]),('教学楼',[1,3,4,12]),('奶茶店',[0,1]),('喷泉',[0])]:
 for j in keys1:print(k,j,' '.join('%i,%i'%tuple(v) for v in np.rint(out[k][j])))

