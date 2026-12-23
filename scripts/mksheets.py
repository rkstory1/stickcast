import glob,subprocess,os,sys
d=sys.argv[1]; per=int(sys.argv[2]) if len(sys.argv)>2 else 12; cols=4 if per>=12 else 3; w=int(sys.argv[3]) if len(sys.argv)>3 else 480; h=w*9//16
fs=sorted(glob.glob(d+'/t*.jpg')); os.makedirs(d+'/../sheets',exist_ok=True)
for k in range(0,len(fs),per):
    ch=fs[k:k+per]; ins=[]
    for f in ch: ins+=['-i',f]
    n=len(ch); lay='|'.join(f"{(i%cols)*w}_{(i//cols)*h}" for i in range(n))
    fl=''.join(f'[{i}:v]scale={w}:{h}[v{i}];' for i in range(n))+''.join(f'[v{i}]' for i in range(n))+f'xstack=inputs={n}:layout={lay}[o]'
    subprocess.run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',fl,'-map','[o]','-frames:v','1',f'{d}/../sheets/s{k//per:02d}.jpg'],check=True)
print(len(fs),'->',sorted(os.listdir(d+'/../sheets')))
