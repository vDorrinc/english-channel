import subprocess,os
from concurrent.futures import ThreadPoolExecutor
S='C:/English Channel/studio/episodes/vshorts/renders/VShort_%d_FINAL.mp4'
def go(n):
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',S%n],capture_output=True,text=True).stdout)
    br=int(9.3e6*8/d-128000); o=f'upload/vshort_{n}.mp4'; a=['ffmpeg','-y','-v','error','-i',S%n,'-c:v','libx264','-preset','veryfast','-b:v',str(br),'-threads','4','-passlogfile',f'upload/p{n}']
    subprocess.run(a+['-pass','1','-an','-f','null','NUL'],check=True)
    subprocess.run(a+['-pass','2','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','+faststart',o],check=True)
    return n,round(os.path.getsize(o)/1e6,2),round(br/1e6,2)
with ThreadPoolExecutor(2) as e:
    for r in e.map(go,[8,9,10,11,12]): print(r,flush=True)
