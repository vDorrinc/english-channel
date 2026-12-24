"""TikTok schedule (London time). Builds plan.json; serve() gives the page the files."""
import json,os
S='C:/English Channel/studio/episodes/shorts/%s.mp4'; V='C:/English Channel/studio/episodes/vshorts/renders/VShort_%d_FINAL.mp4'
P=[
('v07_s1_mall','2026-12-24','22:30',"On Christmas Eve, you can see what everyone secretly wants. Every mall worker wants the same thing.",'christmaseve retail'),
('v07_s2_pony','2026-12-25','18:00',"A kid asked Santa for a pony. His real wish was something else.",'christmas santa'),
(1,'2026-12-26','18:00',"Why did his future self slap the sandwich out of his hand? Would you run for the bus?",'timetravel sandwich'),
('v07_s3_calls','2026-12-27','18:00',"Her Christmas wish was \"Max calls first.\" He was standing 2 feet away.",'crush christmas'),
(5,'2026-12-28','18:00',"What if you were born on Christmas Day? One gift. Twice. When is your birthday?",'christmasbirthday birthday'),
(2,'2026-12-29','18:00',"Never pick up a dollar that doubles every minute. Which minute would you run?",'money dollar'),
(9,'2026-12-30','18:00',"What if you were an only child? Who did you blame when there was nobody to blame?",'onlychild siblings'),
(11,'2026-12-31','18:00',"What if your New Year's resolution came true instantly, and you couldn't stop?",'newyear newyearsresolution'),
(12,'2026-12-31','22:30',"What if midnight never came on New Year's Eve? Who would you hold the clock for?",'newyearseve newyear'),
(10,'2027-01-01','18:00',"What if you got a text from yourself, one year later? It says: duck.",'timetravel newyear'),
('v02_s2_bitcoin','2027-01-02','18:00',"A 9-year-old begged his dad to buy Bitcoin in 2016. Dad handed him a hammer.",'bitcoin timetravel'),
(6,'2027-01-03','18:00',"What if you were the oldest child? What did you get blamed for that wasn't you?",'oldestchild siblings'),
(3,'2027-01-04','18:00',"Why did he tackle his own mom over a box of trash? What did your mom throw away?",'mom nostalgia'),
('v06_s1_toe','2027-01-05','18:00',"You stubbed your toe. Five miles away, your crush screamed.",'crush relatable'),
(7,'2027-01-06','18:00',"What if you were the middle child? What's the longest it took them to notice?",'middlechild siblings'),
('v05_s2_slept','2027-01-07','18:00',"Your mom said she slept great. Then the word LIE appeared over her head.",'mom lies'),
(4,'2027-01-08','18:00',"Never let your mom say she's hungry. Everything she says comes true.",'mom horse'),
(8,'2027-01-09','18:00',"What if you were the youngest child? Did they ever give you the unplugged controller?",'youngestchild siblings'),
('v04_s1_professor','2027-01-10','18:00',"He solved his professor's 30-year problem in 9 seconds.",'genius math'),
('v06_s2_lecture','2027-01-11','18:00',"You blushed in class. Your crush turned red instead.",'crush school'),
('v02_s3_fourth_grade','2027-01-12','18:00',"Never tell a 4th grade class what you want to be.",'timetravel school'),
('v05_s1_thirty','2027-01-13','18:00',"30 students said they did the reading. All 30 lied.",'school lies'),
('v06_s3_library','2027-01-14','18:00',"She figured out it was you. She had timestamps.",'crush library'),
('v04_s3_bank','2027-01-15','18:00',"The bank charged his mom twice. He found it on page 31.",'genius mom'),
('v05_s3_over_you','2027-01-16','18:00',"You could see every lie. Then one appeared over YOU.",'lies plottwist'),
('v04_s2_lonely','2027-01-17','18:00',"The worst part of having infinite IQ? You know the punchline before the joke.",'genius chess'),
('v03_s3_sabertooth','2027-01-18','18:00',"A phone at 9% vs a saber-toothed cat.",'iceage sabertooth'),
('v03_s1_least_useful','2027-01-19','18:00',"You went back 20,000 years and were the least useful person alive.",'iceage timetravel'),
('v02_s1_game7','2027-01-20','18:00',"A 9-year-old called the final score of Game 7 before it started.",'baseball timetravel'),
]
out=[{'n':i,'path':(S%f if isinstance(f,str) else V%f),'name':(f if isinstance(f,str) else 'vshort_%d'%f)+'.mp4','date':d,'time':t,'caption':c,'tags':['whatif']+g.split()+['animation']} for i,(f,d,t,c,g) in enumerate(P)]
if __name__=='__main__':
    assert len(out)==29 and len({o['path'] for o in out})==29 and all(os.path.exists(o['path']) for o in out)
    json.dump(out,open('plan.json','w',encoding='utf-8'),indent=1,ensure_ascii=False); print('ok',len(out))
