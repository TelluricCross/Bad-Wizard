import numpy as np,jax,jax.numpy as jnp,optax,json,base64,time
ld=lambda p:(np.fromfile(p+'.x',np.uint8).reshape(-1,32,32,1),np.fromfile(p+'.y',np.uint8))
X,Y=ld('tr');Xt,Yt=ld('te');names=json.load(open('names.json'));K=len(names)
r=np.random.default_rng(0)
def ini(*s):
    f=np.prod(s[:-1]);return jnp.array(r.normal(0,(2/f)**.5,s),jnp.float32)
P=dict(a=ini(5,5,1,20),ab=jnp.zeros(20),b=ini(3,3,20,44),bb=jnp.zeros(44),c=ini(3,3,44,72),cb=jnp.zeros(72),d=ini(1152,96),db=jnp.zeros(96),e=ini(96,K)*.3,eb=jnp.zeros(K))
cv=lambda x,w,b,p:jax.nn.relu(jax.lax.conv_general_dilated(x,w,(2,2),((p,p),(p,p)),dimension_numbers=('NHWC','HWIO','NHWC'))+b)
def f(P,x,key=None):
    x=cv(x,P['a'],P['ab'],2);x=cv(x,P['b'],P['bb'],1);x=cv(x,P['c'],P['cb'],1);x=x.reshape(x.shape[0],-1)
    if key is not None:x=x*jax.random.bernoulli(key,.7,x.shape)/.7
    x=jax.nn.relu(x@P['d']+P['db']);return x@P['e']+P['eb']
B=256;E=9;S=len(X)//B
opt=optax.adamw(optax.cosine_onecycle_schedule(S*E,4e-3),weight_decay=1e-3);O=opt.init(P)
@jax.jit
def step(P,O,x,y,k):
    def l(P):return optax.softmax_cross_entropy(f(P,x,k),optax.smooth_labels(jax.nn.one_hot(y,K),.03)).mean()
    L,g=jax.value_and_grad(l)(P);u,O=opt.update(g,O,P);return optax.apply_updates(P,u),O,L
k=jax.random.PRNGKey(0);t=time.time()
for e in range(E):
    o=r.permutation(len(X))
    for i in range(S):
        j=np.sort(o[i*B:i*B+B]);k,q=jax.random.split(k);P,O,L=step(P,O,X[j].astype(np.float32)/255,Y[j],q)
    p=np.array(f(P,Xt.astype(np.float32)/255)).argmax(1);print(e,float(L),(p==Yt).mean(),int(time.time()-t),flush=True)
M=np.zeros((K,K),int);np.add.at(M,(Yt,p),1);print({n:round(M[i,i]/M[i].sum(),3) for i,n in enumerate(names)}); [print(names[i],'->',names[j],M[i,j]) for i in range(K) for j in range(K) if i!=j and M[i,j]>M[i].sum()*.012]
out={'names':names,'w':{}}
for n,v in P.items():
    v=np.array(v);s=float(np.abs(v).max()/127) or 1;q=np.round(v/s).astype(np.int8)
    P[n]=jnp.array(q*s,jnp.float32);out['w'][n]=[s,base64.b64encode(q.tobytes()).decode()]
print('int8',(np.array(f(P,Xt.astype(np.float32)/255)).argmax(1)==Yt).mean())
json.dump(out,open('net.json','w'))
np.save('ref.npy',np.array(jax.nn.softmax(f(P,Xt[:50].astype(np.float32)/255))))
