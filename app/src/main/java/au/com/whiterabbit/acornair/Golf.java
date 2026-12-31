package au.com.whiterabbit.acornair;

import java.io.*;
import java.util.*;
import static java.lang.Math.*;

final class Golf {
 static final String[] NAMES={"ACE","NUTWORTH","TANK","PIP","WILLOW","RUSTY"};
 static final String[] HOLES={"Barron Bend","Croc Creek","Cane Train"};
 static final String[] CLUB={"Driver","3 wood","5 iron","7 iron","9 iron","Wedge","Chip","Putter"};
 static final String[] SPIN={"Neutral","Backspin","Topspin","Draw","Fade","Back + draw","Back + fade","Top + draw","Top + fade"};
 static final String[] LIES={"Tee","Fairway","Fringe","Green","Rough","Bush","Cane","Bunker","Water"};
 static final int[] PAR={4,3,5},FX={73,3,22},FZ={322,151,448},MAX={215,185,155,130,105,75,32,26},LOFT={15,19,25,31,39,50,34,0};
 static final double[] WX={2.2,-3.4,1.2},WZ={-1.5,.8,2.3};
 static final double[][] SKILL={{1.2,1.25,1,1,1,1.15},{.95,.65,1,1,.8,.85},{1.12,1.15,.85,1.35,1,1},{1,1.1,1,1,1,1.15},{.82,.65,1.12,1,1,.7},{1,.9,1,1.15,.55,1}};
 static final double[] SWING={.212,.334,.294,.184,.358,.267},LIE={1,1,.97,1,.8,.62,.6,.62,1},FRICTION={3.4,3.4,3.4,1.55,9,13,18,30,30},BOUNCE={.36,.38,.3,.3,.2,.15,.08,0,0};
 static final int MENU=0,AIM=1,TIMING=2,STRIKE=3,FLIGHT=4,RESULT=5,CARD=6;
 static final double DT=1./120;
 static class Course {
  static final int W=641,H=1121;
  final short[] heights=new short[W*H];
  final byte[] terrain=new byte[W*H];
  final float[][] trees;
  Course(InputStream stream)throws IOException{
   try(DataInputStream in=new DataInputStream(new BufferedInputStream(stream,65536))){
    trees=new float[in.readInt()][5];
    for(float[] t:trees)for(int i=0;i<5;i++)t[i]=in.readFloat();
    for(int i=0;i<heights.length;i++){heights[i]=in.readShort();terrain[i]=in.readByte();}
   }
  }
  int lie(double x,double z){return terrain[max(0,min(H-1,(int)round((z+48)*2)))*W+max(0,min(W-1,(int)round((x+160)*2)))];}
  double y(double x,double z){
   double a=max(0,min(W-1.001,(x+160)*2)),b=max(0,min(H-1.001,(z+48)*2));
   int k=(int)b*W+(int)a;a-=(int)a;b-=(int)b;
   return .001*((heights[k]*(1-a)+heights[k+1]*a)*(1-b)+(heights[k+W]*(1-a)+heights[k+W+1]*a)*b);
  }
 }
 static class Path {
  final float[] x=new float[4802],y=new float[4802],z=new float[4802];
  int end,land=-1;String result="rest",tree="";
  double near=1e6,peak=0;
  void point(int i,double a,double b,double c){x[i]=(float)a;y[i]=(float)b;z[i]=(float)c;end=i;peak=max(peak,b-y[0]);}
 }
 final Course[] courses;
 Course c;
 int state=MENU,player=5,hole,shots,club,spin,putts,sandShots;
 int[] score=new int[3];
 double x,z,aim,power,age,elapsed,miss,needle,rotation=.19,carry;
 boolean overhead;
 Path path,preview;
 String event="",message="";
 int previewClub=-1,previewSpin=-1;
 double previewAim,previewPower;
 Golf(Course[] courses){this.courses=courses;c=courses[0];}
 double dist(){return hypot(FX[hole]-x,FZ[hole]-z);}
 int lie(){return c.lie(x,z);}
 double factor(int k){
  int l=lie();double[] p=SKILL[player];
  return k==7?p[2]:p[0]*(l>=4?p[3]:1)*(l==7&&k>=5?1:LIE[l]);
 }
 void begin(int h){
  if(h==0)Arrays.fill(score,0);
  hole=h;c=courses[h];shots=putts=sandShots=score[h]=0;x=z=0;message="";ready();
 }
 void ready(){
  state=AIM;age=power=0;spin=0;overhead=false;preview=null;
  aim=atan2(FX[hole]-x,FZ[hole]-z);
  if(hole==2&&shots==0)aim=atan2(-27,220);
  if(hole==0&&shots==0)aim=atan2(15,200);
  if(lie()==3||dist()<9)club=7;
  else{club=lie()==0?0:1;for(int j=club;j<=6;j++)if(MAX[j]*factor(j)>=dist()*.97)club=j;}
 }
 void guide(){
  double p=power>.04?power:1;
  if(preview!=null&&club==previewClub&&spin==previewSpin&&abs(aim-previewAim)<.0003&&abs(p-previewPower)<.002)return;
  preview=simulate(p,0);previewClub=club;previewSpin=spin;previewAim=aim;previewPower=p;
 }
 void release(){
  if(state!=AIM||power<(club==7?.01:.06)){power=0;return;}
  if(club==7)strike(0);else{state=TIMING;age=0;needle=-1;}
 }
 void strike(double error){
  if(state!=AIM&&state!=TIMING)return;
  miss=error;state=STRIKE;age=0;
 }
 double duration(){return club==7?.16:SWING[player];}
 void step(double dt){
  elapsed+=dt;age+=dt;
  if(state==TIMING)needle=-cos(age*3.3*SKILL[player][5]);
  if(state==STRIKE&&age>=duration()){
   path=simulate(power,miss);shots++;if(club==7)putts++;if(lie()==7)sandShots++;
   state=FLIGHT;age=0;message="";
  }else if(state==FLIGHT&&age*1.55>=path.end*DT){finish();}
  else if(state==RESULT&&age>1.55){if(path.result.equals("cup"))state=CARD;else ready();}
 }
 void finish(){
  Path p=path;int k=p.end;double a=p.x[k],b=p.z[k],d=hypot(a-x,b-z),left=hypot(a-FX[hole],b-FZ[hole]);
  int l=c.lie(a,b),from=lie();state=RESULT;age=0;
  if(p.result.equals("cup")){
   score[hole]=shots;message=shots==1?"Hole in one!":shots<PAR[hole]?"Under par!":shots==PAR[hole]?"Par!":"In the cup!";
   event=shots==1?"ace":shots==8?"eight":putts==3?"threePutt":shots<PAR[hole]?"great":shots==PAR[hole]?"par":shots==PAR[hole]+1?"bogey":"tough";return;
  }
  if(!p.result.equals("rest")){
   shots++;event=p.result;message=(event.equals("water")?"Splash":"Out of bounds")+"  •  +1 penalty";return;
  }
  message=LIES[l]+"  •  "+format(left);
  if(club==7)event=p.near<.47&&left>.48?"lip":d>dist()+1?"past":d<dist()-.24?"short":"gimme";
  else if(!p.tree.isEmpty())event=l<=3?"lucky":p.tree;
  else if(l==7)event=from==7?"trapped":"sand";
  else if(from==7&&l<=3)event=sandShots==1?"sandFirstEscape":sandShots==3?"sandThirdEscape":"sandLateEscape";
  else if(l==5||l==6)event="bush";
  else if(from>=4&&l<=3)event="save";
  else if(shots==1&&PAR[hole]==3&&left<3)event="close";
  else if(shots==1&&d<35)event=hole==0?"first":"chunk";
  else if(l==3)event="green";
  else if(miss>.58)event="slice";
  else if(l==4)event="rough";
  else if(d>208&&club==0)event="long";
  else if(p.peak>31)event="high";
  else event=l==1?"fairway":"";
  x=a;z=b;
 }
 static String format(double d){return d<20?String.format(Locale.US,"%.1f m",d):round(d)+" m";}
 static double speed(double range,double angle){
  if(angle==0)return sqrt(3.1*max(.05,range));
  double lo=1,hi=98;
  for(int i=0;i<15;i++){
   double v=(lo+hi)*.5,vx=v*cos(angle),vy=v*sin(angle),h=0,d=0;
   do{double k=.0021*hypot(vx,vy)*DT;vx-=vx*k;vy-=vy*k+9.81*DT;d+=vx*DT;h+=vy*DT;}while(h>0);
   if(d<range)lo=v;else hi=v;
  }
  return lo;
 }
 Path simulate(double strength,double error){
  Path p=new Path();double[] skill=SKILL[player];
  double loft=toRadians(LOFT[club]),v=speed(MAX[club]*strength*factor(club),loft),a=x,b=z,h=c.y(x,z)+.02;
  double side=club==7||spin<3?0:spin%2==1?-1:1,roll=club==7?0:spin==1||spin==5||spin==6?-1:spin==2||spin>=7?1:0;
  double go=aim+error*skill[1]*.035,vx=sin(go)*v*cos(loft),vz=cos(go)*v*cos(loft),vy=v*sin(loft);
  double curl=(error*skill[1]*7.5+side*1.85)*MAX[club]/215.*(player==3?1.55:1);
  boolean air=club!=7;int hit=-1;
  p.point(0,a,h,b);
  for(int i=1;i<=4800;i++){
   double flat=hypot(vx,vz),floor=c.y(a,b);
   if(air){
    double drag=.0021*hypot(flat,vy),u=min(1,max(0,(h-floor)/8)),nx=vz/max(flat,.01),nz=-vx/max(flat,.01);
    vx+=(-vx*drag+(WX[hole]*skill[4]*.42+nx*curl)*u)*DT;
    vz+=(-vz*drag+(WZ[hole]*skill[4]*.42+nz*curl)*u)*DT;
    vy-=DT*(vy*drag+9.81+roll*min(1.15,flat*.023)*u);
    h+=vy*DT;
   }else{
    double f=FRICTION[c.lie(a,b)];
    if(flat<.03)break;
    vx-=DT*(9.81*(c.y(a+.25,b)-c.y(a-.25,b))*2+vx/flat*f);
    vz-=DT*(9.81*(c.y(a,b+.25)-c.y(a,b-.25))*2+vz/flat*f);
    if(flat<=f*DT+.02){vx=vz=0;}
   }
   a+=vx*DT;b+=vz*DT;floor=c.y(a,b);int l=c.lie(a,b);
   if(!air)h=floor;
   if(air)for(int j=0;j<c.trees.length;j++){
    float[] t=c.trees[j];if(j==hit||abs(a-t[0])>t[4]||abs(b-t[1])>t[4])continue;
    double r=hypot(a-t[0],b-t[1]),y=h-t[2];
    if(y<t[3]*.55&&r<.37){vx*=-.46;vz*=-.46;hit=j;p.tree="wood";}
    else if(hypot(r,y-t[3]*.72)<t[4]){vx*=.31;vz*=.31;vy*=.36;curl=0;hit=j;p.tree="tree";}
   }
   p.point(i,a,max(h,floor),b);
   if(abs(a)>150||b< -40||b>FZ[hole]+56){p.result="lost";break;}
   if(l==8&&(!air||h<-.6||h<=floor)){p.result="water";break;}
   if(h<=floor){
    double near=hypot(a-FX[hole],b-FZ[hole]);p.near=min(p.near,near);
    if(near<.34&&hypot(vx,vz)<4.6&&abs(vy)<14){p.result="cup";break;}
    if(air){
     if(p.land<0)p.land=i;
     h=floor;vy=abs(vy)*BOUNCE[l];double keep=(l==3?.62:l<3?.72:.5)*(1+roll*(roll<0?.48:.22));
     vx*=keep;vz*=keep;curl*=.3;roll*=.32;
     if(vy<1.1||l==7){air=false;vy=0;}
    }
   }
  }
  return p;
 }
}
