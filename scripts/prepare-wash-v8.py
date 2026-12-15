"""Protect decorative graphics and suspension from body paint."""
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np
from scipy import ndimage as nd
root=Path(__file__).resolve().parents[1];assets=root/'assets'
for t in range(4):
    body=np.array(Image.open(assets/f'wash-body-{t}.webp').convert('RGBA'))
    mask=np.array(Image.open(assets/f'panel-detail-{t}.webp').convert('RGBA'))
    r,g,b=body[:,:,:3].astype(float).transpose(2,0,1)
    region=Image.new('L',(945,600));d=ImageDraw.Draw(region)
    if t==2:
        for box in [(78,246,505,277),(78,381,865,410)]:d.rectangle(box,fill=255)
    if t==3:
        for box in [(195,190,395,251),(385,192,579,301),(250,257,337,317),(592,255,700,317)]:
            d.rectangle(box,fill=255)
    area=np.array(region)>0
    yellow=(r>90)&(g>55)&(g/np.maximum(r,1)>.48)&(b/np.maximum(g,1)<.76)
    protected=yellow&area
    protected=nd.binary_closing(protected,iterations=2)
    protected=nd.binary_dilation(protected,iterations=4)
    if t==3:
        # Keep the springs and their highlights metallic/gold.
        for x0,x1 in [(250,337),(592,700)]:
            protected[257:317,x0:x1]=True
    mask[:,:,3][protected]=0
    Image.fromarray(mask).save(assets/f'panel-v8-{t}.webp','WEBP',quality=96,method=6)
