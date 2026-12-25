import torch,json,base64,numpy as np,sys
from net import Net
names=json.load(open('data/names.json'));ck=torch.load('data/ck.pt',weights_only=True);n=Net(len(names));n.load_state_dict(ck['ema']);n.eval()
L=[];Q=[];F=[]
def add(W,b,ks,st,ci,co):
    # W: [..., co] ; one scale per output
    s=np.abs(W.reshape(-1,co)).max(0)/127+1e-12;q=np.clip(np.round(W/s),-127,127).astype(np.int8);L.append([ks,st,ci,co]);Q.append(q.tobytes());F.append(s.astype(np.float32).tobytes()+b.astype(np.float32).tobytes())
for m in n.f:
    c,b=m[0],m[1];g=(b.weight/(b.running_var+b.eps).sqrt()).detach().numpy();W=c.weight.detach().numpy()*g[:,None,None,None];B=(b.bias-b.running_mean*b.weight/(b.running_var+b.eps).sqrt()).detach().numpy()
    add(W.transpose(2,3,1,0),B,c.kernel_size[0],c.stride[0],c.in_channels,c.out_channels)
g=(n.bd.weight/(n.bd.running_var+n.bd.eps).sqrt()).detach().numpy();W=n.d.weight.detach().numpy()*g[:,None];B=n.d.bias.detach().numpy()*g+(n.bd.bias-n.bd.running_mean*n.bd.weight/(n.bd.running_var+n.bd.eps).sqrt()).detach().numpy()
C=n.d.in_features//16;W=W.reshape(-1,C,16).transpose(2,1,0).reshape(16*C,-1) # game keeps pixels in y,x,channel order
add(W,B,1,1,16*C,W.shape[1]);add(n.e.weight.detach().numpy().T,n.e.bias.detach().numpy(),1,1,n.e.in_features,len(names))
o={'id':sys.argv[1],'names':names,'l':L,'w':base64.b64encode(b''.join(Q)).decode(),'f':base64.b64encode(b''.join(F)).decode()}
open('../js/net.js','w').write('// What the spellbook has learned: '+str(len(names))+' things. Made by tools/train.py; see README.\nwindow.NET = '+json.dumps(o,separators=(',',':'))+';\nif (window.wakeBrain) wakeBrain();\n')
x=torch.from_numpy(np.fromfile('data/t.x',np.uint8,1024*200).reshape(-1,1,32,32).copy()).float()/255
json.dump(torch.softmax(n(x),1).max(1)[0].tolist(),open('data/ref.json','w'));print('step',ck['s'],sum(map(len,Q)))
