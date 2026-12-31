package au.com.whiterabbit.acornair;
import java.io.*;
import static java.lang.Math.*;
public class PortraitCheck {
 static void check(boolean ok){if(!ok)throw new AssertionError();}
 static final int[][] sizes={{320,568},{360,640},{360,800},{393,852},{412,915},{432,960},{600,960},{768,1024},{720,1600},{1080,2340},{1080,2520}};
 public static void main(String... args)throws Exception{
  Framing[] fits=new Framing[sizes.length];
  for(int i=0;i<fits.length;i++){
   int w=sizes[i][0],h=sizes[i][1];
   Framing f=fits[i]=new Framing((float)w/h);
   double height=h/min(w/360.,h/540.);
   check(height*.63+12<height-145);
   for(int y=133;y<height-148;y++)check(y+Framing.pullDistance(360,height,y)<=height-18+.001);
   for(int d=10;d<=440;d+=5)check(.5-d/(4*f.half*(f.overviewHeight(d)-7))>131/height);
  }
  try(DataInputStream in=new DataInputStream(new BufferedInputStream(new FileInputStream(new File(args[0],"players.bin"))))){
   float[][] mesh=new float[in.readInt()][];
   for(int i=0;i<mesh.length;i++){
    mesh[i]=new float[in.readInt()*6];
    for(int j=0;j<mesh[i].length;j++)mesh[i][j]=in.readFloat();
    in.skipNBytes(2L*in.readInt());
   }
   int[] parts=new int[in.readInt()];
   for(int i=0;i<parts.length;i++)parts[i]=in.readInt();
   float[] a=new float[16];
   double[][] bounds={{1,0,1,0},{1,0,1,0},{1,0,1,0}};
   for(int player=0;player<6;player++)for(int frame=0;frame<162;frame++){
    boolean menu=frame<48,putt=frame>=97;
    double scale=putt?.72:1,pitch=toRadians(putt?26:20),c=cos(pitch),s=sin(pitch);
    double[] b=bounds[menu?0:putt?2:1];
    for(int part:parts){
     if(in.readInt()==0)continue;
     for(int j=0;j<16;j++)a[j]=in.readFloat();
     if(frame>=146)continue;
     float[] m=mesh[part];
     for(int j=0;j<m.length;j+=6){
      double u=m[j],v=m[j+1],w=m[j+2];
      double X=u*a[0]+v*a[4]+w*a[8]+a[12],Y=u*a[1]+v*a[5]+w*a[9]+a[13],Z=u*a[2]+v*a[6]+w*a[10]+a[14];
      double x=menu?X*cos(.2)+Z*sin(.2):scale*Z-(putt?1.25:1.75);
      double y=menu?Y-1.18:scale*Y-.025,z=menu?X*sin(.2)-Z*cos(.2):scale*X;
      for(Framing f:fits){
       double depth=menu?f.menuDistance()+z:f.distance(putt)-y*s+z*c;
       double px=.5+(x+(menu?0:f.offset(putt)))/(depth*f.frameWidth);
       double py=(menu?.31:.63)-(menu?y:y*c+z*s)/(2*depth*f.half);
       b[0]=min(b[0],px);b[1]=max(b[1],px);b[2]=min(b[2],py);b[3]=max(b[3],py);
      }
     }
    }
   }
   for(double[] b:bounds)System.out.println(java.util.Arrays.toString(b));
   check(bounds[0][2]>56./540&&bounds[0][3]<.545);
   for(double[] b:bounds)check(b[0]>0&&b[1]<1&&b[2]>0&&b[3]<.73);
  }
 }
}
