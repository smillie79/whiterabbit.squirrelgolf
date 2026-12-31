package au.com.whiterabbit.acornair;
import java.io.*;
import static java.lang.Math.*;
import static au.com.whiterabbit.acornair.Golf.*;
public class Play{
 public static void main(String[] args)throws Exception{
  Course[] all=new Course[3];
  for(int i=0;i<3;i++)all[i]=new Course(new FileInputStream(args[0]+"/hole"+i+".bin"));
  Golf g=new Golf(all);
  for(int p=0;p<6;p++){
   g.player=p;
   for(int h=0;h<3;h++){
    g.begin(h);
    while(g.state!=CARD&&g.shots<14){
     double best=1e9,angle=g.aim,str=0,start=g.aim;
     for(int j=-4;j<=4;j++)for(int m=(g.club==7?1:3);m<=40;m++){
      g.aim=start+j*(g.club==7?.026:.045);
      Path t=g.simulate(m/40.,0);
      double d=t.result.equals("cup")?-1:t.result.equals("rest")?hypot(t.x[t.end]-FX[h],t.z[t.end]-FZ[h]):1e6;
      if(d<best){best=d;angle=g.aim;str=m/40.;}
     }
     
     g.aim=angle;g.power=str;g.release();if(g.state==TIMING)g.strike(0);
     for(int n=0;n<2400&&g.state!=AIM&&g.state!=CARD;n++)g.step(.01667);
     if(g.state==AIM&&g.shots==0)throw new AssertionError();
    }
    System.out.println(NAMES[p]+" "+h+" "+g.shots+" "+g.state);
    if(g.state!=CARD)throw new AssertionError(g.dist()+"m remaining");
   }
  }
 }
}
