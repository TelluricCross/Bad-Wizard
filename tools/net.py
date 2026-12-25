import torch,torch.nn as nn,torch.nn.functional as F,time
class Net(nn.Module):
    def __init__(s,K,w=(32,64,128,192),d=256):
        super().__init__();a,b,c,e=w
        def cb(i,o,k=3,st=1): return nn.Sequential(nn.Conv2d(i,o,k,st,k//2,bias=False),nn.BatchNorm2d(o),nn.ReLU(True))
        s.f=nn.Sequential(cb(1,a,5,2),cb(a,b,3,1),cb(b,c,3,2),cb(c,c),cb(c,e,3,2),cb(e,e))
        s.d=nn.Linear(e*16,d);s.bd=nn.BatchNorm1d(d);s.e=nn.Linear(d,K)
    def forward(s,x):
        x=s.f(x).flatten(1);x=F.dropout(x,.2,s.training);x=F.relu(s.bd(s.d(x)));return s.e(F.dropout(x,.1,s.training))
