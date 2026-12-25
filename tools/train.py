import torch,torch.nn.functional as F,numpy as np,json,time,sys,os
from net import Net
torch.manual_seed(1);D='data/';K=len(json.load(open('data/names.json')))
def ld(p):return np.memmap(D+p+'.x',np.uint8,'r').reshape(-1,1024),np.fromfile(D+p+'.y',np.uint16)
tr=[ld('a'),ld('b')];Xt,Yt=ld('t');EP=float(sys.argv[1]);B=384
N=sum(len(y) for _,y in tr);S=int(N*EP/B);n=Net(K).to(memory_format=torch.channels_last)
dec=[p for p in n.parameters() if p.ndim>1];nod=[p for p in n.parameters() if p.ndim<=1]
o=torch.optim.AdamW([{'params':dec,'weight_decay':2e-2},{'params':nod,'weight_decay':0}],1e-3)
sc=torch.optim.lr_scheduler.OneCycleLR(o,4e-3,total_steps=S+1,pct_start=.12,div_factor=8,final_div_factor=400)
ema={k:v.clone() for k,v in n.state_dict().items()}
def batches():
    r=np.random.default_rng(0);C=65536
    while 1:
        cs=[(f,i) for f in (0,1) for i in range(0,len(tr[f][1])-C//2,C//2)];r.shuffle(cs)
        for a in range(0,len(cs)-1,2):
            xs=[];ys=[]
            for f,i in cs[a:a+2]:xs.append(tr[f][0][i:i+C//2]);ys.append(tr[f][1][i:i+C//2])
            x=np.concatenate(xs);y=np.concatenate(ys);p=r.permutation(len(x))
            for j in range(0,len(x)-B+1,B):yield x[p[j:j+B]],y[p[j:j+B]]
def ev(m):
    m.eval();c=c5=0
    with torch.no_grad(),torch.autocast('cpu',torch.bfloat16):
        for i in range(0,len(Yt),1000):
            q=m(torch.from_numpy(Xt[i:i+1000].copy()).float().div_(255).view(-1,1,32,32)).float();y=torch.from_numpy(Yt[i:i+1000].astype(np.int64));t=q.topk(5,1).indices==y[:,None];c+=t[:,0].sum().item();c5+=t.any(1).sum().item()
    m.train();return c/len(Yt),c5/len(Yt)
t=time.time();al=0;G=batches()
for s in range(S):
    x,y=next(G);x=torch.from_numpy(x).float().div_(255).view(-1,1,32,32).to(memory_format=torch.channels_last);y=torch.from_numpy(y.astype(np.int64))
    with torch.autocast('cpu',torch.bfloat16):q=n(x)
    l=F.cross_entropy(q.float(),y,label_smoothing=.05);o.zero_grad(set_to_none=True);l.backward();torch.nn.utils.clip_grad_norm_(n.parameters(),2.);o.step();sc.step();al=.99*al+.01*l.item()
    if s%10==0:
        d=min(.985,(1+s)/(20+s))
        with torch.no_grad():
            for k,v in n.state_dict().items():
                if v.dtype.is_floating_point:ema[k].lerp_(v,1-d)
                else:ema[k].copy_(v)
    if s%1000==999 or s==S-1:
        torch.save({'ema':ema,'s':s},D+'ck.pt');m=Net(K);m.load_state_dict(ema);print(s+1,S,round(al,3),'top1 %.3f top5 %.3f'%ev(m),int(time.time()-t),'s',flush=True)
