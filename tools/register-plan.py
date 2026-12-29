"""绘图对应点只用于拟合土地利用示意图与漫游的相对位置，不移动原始要素。"""
from pathlib import Path
import numpy as np, json, csv
base=Path(__file__).resolve().parents[1]
out=base/'地图资料'
d=json.loads((base/'src'/'layout.json').read_text('utf-8'))
p={int(k):np.array(v) for k,v in d['P'].items()}
# Image is supplied by the user, 1280x1538. Approximate pixel centres, not surveyed control.
targets={2:[320,404],3:[320,435],4:[596,494],5:[681,446],6:[661,422],7:[612,425],8:[540,490],9:[541,398],10:[374,396],11:[434,395],12:[434,369],13:[483,343],19:[763,590],20:[871,591],21:[841,551],37:[618,530],38:[711,483],39:[746,545],41:[827,471],42:[781,340],44:[739,202],47:[806,150],55:[915,178],79:[839,329]}
pairs=[['B%03d'%k,*((p[k].min(0)+p[k].max(0))/2),*v] for k,v in targets.items()]
pairs+=[['操场中心',*d['Q']['10'],713,277],['中轴圆形绿地',0,340,712,595]]
a=np.array([line[1:] for line in pairs])
xz=np.c_[a[:,:2],np.ones(len(a))]
uv=a[:,2:]
m=np.linalg.lstsq(xz,uv,rcond=None)[0]
pred=xz@m
diff=np.linalg.norm(pred-uv,axis=1)
loo=[]
for i in range(len(pairs)):
 mask=np.arange(len(pairs))!=i
 pred1=xz[i]@np.linalg.lstsq(xz[mask],uv[mask],rcond=None)[0]
 loo.append(np.linalg.norm(pred1-uv[i]))
rmse=lambda a:float(np.sqrt(np.mean(np.square(a))))
report={'source':'用户提供的新疆师范大学土地利用类型图，1280 × 1538 像素','pairs':len(pairs),'axes':'图像左上角为 (0,0)，u 向右，v 向下','formula':'[u,v] = [x,z,1] @ M','M':m.tolist(),'fit_rmse_px':rmse(diff),'loo_rmse_px':rmse(loo),'max_residual_px':float(max(diff)),'notes':'24 组轮廓包围盒中心、田径场和中轴圆形绿地的图上对应。误差为人工读图拟合的像素残差，不代表地面精度。只用于初判楼宇用途、相对位置。补建范围避让现有建筑、道路及实测网。'}
print('Fit:',report['pairs'],round(report['fit_rmse_px'],2),round(report['loo_rmse_px'],2))
(out/'用地图拟合说明.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
with (out/'用地图对应点.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f);w.writerow(['对应点','场景 x','场景 z','示意图 u','示意图 v','拟合 u','拟合 v','残差 px','留一残差 px'])
 for i,row in enumerate(pairs): w.writerow([row[0]]+[round(x,3) for x in [*row[1:],*pred[i],diff[i],loo[i]]])
assert len(pairs)==26 and rmse(loo)<16
