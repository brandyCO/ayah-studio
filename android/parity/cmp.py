import sys, math
from PIL import Image
import numpy as np
c=sys.argv[1]; ts=sys.argv[2].split(',')
s=Image.new('RGB',(len(ts)*200,2*356))
for i,t in enumerate(ts):
  a=Image.open(f'{c}/web_{t}.jpg').convert('RGB'); b=Image.open(f'{c}/nat_{t}.png').convert('RGB')
  A=np.asarray(a).astype(float); B=np.asarray(b).astype(float)
  print(t,'psnr',round(10*math.log10(255**2/max(((A-B)**2).mean(),1e-9)),1))
  s.paste(a.resize((200,356)),(i*200,0)); s.paste(b.resize((200,356)),(i*200,356))
s.save(f'{c}/cmp.jpg')
